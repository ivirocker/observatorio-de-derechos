import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { congressVotes } from '../../src/data/congress-votes';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { editorialRevision } from '../ai/editorial-contract.ts';
import { projectEditorialPilot, readEditorialPilot } from './editorial-pilot.ts';
import { loadAuditStates, type AuditStates } from '../ai/productivity.ts';
import { fichaPolicy } from '../../shared/model/ficha-policy.ts';

const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const fingerprint = (value: unknown) => digest(JSON.stringify(value));
export const reconstructionRevision = 'r4-reconstruction-v2';
export const originalRevision = '1b375d0d13abb8e78979e687b8360139c9806800';
type Pilot = Awaited<ReturnType<typeof readEditorialPilot>>;
type PilotRow = Pilot['rows'][number];
type Catalog = Awaited<ReturnType<typeof readCatalog>>;
type Inventory = Awaited<ReturnType<typeof readParliamentaryCut>>;
type Register = Awaited<ReturnType<typeof readCongressRegister>>['votes'];

// Historical decisions are provenance, never a new validation or authorization.
// The four votes of the Cliente Financiero sample remain separate acts.
const sample = [
  { id: 'eutanasia', identities: ['congreso-14-20210318-s85-v12'], historicalDecision: 'accepted-with-limitations' },
  { id: 'rdl-21-2026', identities: ['congreso-15-20260916-s198-v16'], historicalDecision: 'pending-semantic-review' },
  { id: 'sordoceguera', identities: ['congreso-15-20260916-s198-v20'], historicalDecision: 'pending-semantic-review' },
  { id: 'rdl-36-2020', identities: ['congreso-14-20210128-s70-v3'], historicalDecision: 'needs-evidence' },
  { id: 'vivienda', identities: ['congreso-14-20230427-s256-v173'], historicalDecision: 'needs-evidence' },
  { id: 'cliente-financiero', identities: ['congreso-14-20230518-s262-v3', 'congreso-14-20230518-s262-v5', 'congreso-14-20230518-s262-v8', 'congreso-14-20230518-s262-v9'], historicalDecision: 'needs-evidence' },
  { id: 'donacion', identities: ['congreso-xv-donacion-enmienda-senado'], historicalDecision: 'needs-evidence' },
] as const;

type Check = {
  id: string;
  gate: 'G1' | 'G2' | 'G3' | 'G4' | 'G5' | 'G6' | 'G7' | 'G8';
  subject: string;
  field: string;
  applicability: 'applicable';
  status: 'pass' | 'pending';
  severity: 'blocking' | 'review';
  reason: string;
  evidenceRefs: readonly string[];
  validatorRevision: string;
};

function check(gate: Check['gate'], subject: string, field: string, status: Check['status'],
  severity: Check['severity'], reason: string, evidenceRefs: readonly string[] = []): Check {
  return { id: [gate, subject, field].join(':'), gate, subject, field, applicability: 'applicable', status, severity, reason, evidenceRefs, validatorRevision: reconstructionRevision };
}

// Only the missing-field signals that R3 actually exposes. Not the complete W01–W27 engine.
// A reference is a locator, not evidence that the underlying document was read.
function warnings(row: PilotRow, amendment: boolean) {
  const mapping: Record<string, string> = {
    'exact-act': amendment ? 'W02' : 'W01', 'formal-result': 'W03',
    tallies: 'W21', 'group-tallies': 'W04', collectives: 'W10', 'legal-status': 'W06',
  };
  return row.missingEssential.flatMap(field => {
    const code = mapping[field];
    return code ? [{ code, subjectId: row.identity, fieldPath: field, scope: row.identity,
      severity: 'blocking' as const, catalogRevision: 'WA01-rev1',
      evidenceRefs: [],
      checkedOn: null, // El aviso es una señal de carencia, no una revisión de fuente.
      reason: 'Carencia detectada por R3; requiere cotejo, no certificación del documento.' }] : [];
  });
}

function snapshot(vote: ReturnType<typeof congressVotes>[number], row: PilotRow, catalog: Catalog, inventory: Inventory) {
  const summary = citizenVoteSummary(vote, inventory.initiatives);
  // No new wording, inference or attributed literal quote: reproduce the existing reader.
  const claim = (field: string, value: unknown, evidenceRefs: readonly string[]) => ({
    field, value, evidenceRefs, evidenceRole: 'candidate-locators' as const,
    provenance: 'existing-reader' as const, semanticStatus: 'pending' as const,
  });
  return [
    claim('title', vote.title, row.evidence.act),
    claim('date', vote.date, row.evidence.result),
    claim('act', summary.act, row.evidence.act),
    claim('proposal', summary.proposal, row.evidence.act),
    claim('formal-result', { outcome: vote.outcome, text: summary.outcome }, row.evidence.result),
    claim('tallies', { for: vote.tallies.for, against: vote.tallies.against, abstentions: vote.tallies.abstentions }, row.evidence.result),
    claim('group-tallies', vote.groups.map(group => ({ id: group.id, label: group.label,
      tallies: { for: group.tallies.for, against: group.tallies.against, abstentions: group.tallies.abstentions },
      sources: group.sources ?? [] })), row.evidence.groups),
    claim('collectives', { text: summary.affected, source: summary.affectedSource ?? null, context: summary.context ?? null }, row.evidence.collectives),
    claim('effect', summary.consequence, row.sources),
    // Keep distinct scoped legal statuses and source per date; no inference from vote outcome.
    claim('legal-status', voteLegalStatus(vote, inventory, catalog), row.evidence.legal),
    claim('limitations', summary.verification, row.sources),
  ];
}

export function projectReconstructedReview(pilot: Pilot, catalog: Catalog, inventory: Inventory, register: Register, states: AuditStates) {
  const votes = congressVotes(catalog.release.changes, inventory, register, catalog.release.evidence);
  const byId = new Map(votes.map(vote => [vote.identity ?? vote.id, vote]));
  const rows = new Map(pilot.rows.map(row => [row.identity, row]));
  if (byId.size !== votes.length || rows.size !== pilot.combinedTotal || byId.size !== rows.size) {
    throw Error('Universo R4 incompatible con R3.');
  }
  for (const [id, row] of rows) {
    const vote = byId.get(id);
    if (!vote || vote.id !== row.route ||
        JSON.stringify([...new Set([id, vote.id, ...vote.aliases])].sort()) !== JSON.stringify(row.aliases) ||
        fingerprint(row.evidence) !== row.evidenceFingerprint) throw Error('Identidad, alias o huella R3 incompatible: ' + id);
  }
  // A self-consistent hash is not proof of authenticity: derive the complete R3
  // projection again from the same pinned data and operational state.
  const { schemaVersion, sourceCut, ...observed } = pilot;
  if (schemaVersion !== 1 || sourceCut.policy !== fichaPolicy.revision ||
      fingerprint(observed) !== fingerprint(projectEditorialPilot(catalog, inventory, register, states, sourceCut.day))) {
    throw Error('Proyección R3 incompatible con datos o estados de origen.');
  }
  const proposals = sample.map(item => {
    const acts = item.identities.map(identity => {
      const row = rows.get(identity);
      const vote = byId.get(identity);
      if (!row || !vote) throw Error('Muestra histórica ausente del corte: ' + identity);
      const eligible = row.scope === 'included' && row.readyForPilot && !row.eligibility.deferred && row.missingEssential.length === 0;
      return {
        identity, route: row.route, aliases: row.aliases, dossierKey: row.dossierKey, scope: row.scope,
        selectorReason: row.reason, eligibility: row.eligibility, missingEssential: row.missingEssential,
        missingComplementary: row.missingComplementary, evidence: row.evidence, evidenceFingerprint: row.evidenceFingerprint,
        action: row.action, warnings: warnings(row, item.id === 'cliente-financiero' || item.id === 'sordoceguera' || item.id === 'donacion'),
        // Empty for blocked candidates; no draft for pending acts and no proposed modification.
        claims: eligible ? snapshot(vote, row, catalog, inventory) : [],
        draft: eligible ? 'existing-reproduction' as const : null,
        diff: [] as never[],
      };
    });
    const data = {
      schemaVersion: 1, revision: reconstructionRevision, originalRevision, originalArtifactsRecovered: false,
      caseId: item.id, historicalDecision: item.historicalDecision, kind: 'review-sample',
      sourceCut: pilot.sourceCut, editorialContract: editorialRevision,
      warningCatalogRevision: 'WA01-rev1', projectionRevision: 'R3',
      evidenceFingerprint: fingerprint(acts.map(act => [act.identity, act.evidenceFingerprint])),
      acts,
      authorization: null,
    };
    return { ...data, proposalHash: fingerprint(data) };
  });
  const reports = proposals.map(proposal => {
    const { proposalHash, ...payload } = proposal;
    if (fingerprint(payload) !== proposalHash) throw Error('Huella de propuesta R4 incompatible.');
    const checks: Check[] = proposal.acts.flatMap(act => [
      check('G1', act.identity, 'identity-route-alias', 'pass', 'blocking', 'Identidad, ruta, alias y huella de proyección cotejados con R3.'),
      check('G2', act.identity, 'material-scope', act.scope === 'included' ? 'pass' : 'pending', 'blocking',
        act.scope === 'included' ? 'Incluida por selector existente; no equivale a nueva admisión.' : 'No admitida por selector; requiere evidencia material.'),
      ...['formal-result', 'tallies', 'group-tallies'].map(field => check('G3', act.identity, field, 'pending', 'blocking',
        act.missingEssential.includes(field) ? 'Carencia detectada por R3.' : 'Pendiente de cotejo semántico; no basta con el recuento almacenado.',
        field === 'group-tallies' ? act.evidence.groups : act.evidence.result)),
      check('G4', act.identity, 'title', 'pending', 'blocking', 'La denominación del lector debe cotejarse con el acto exacto.', act.evidence.act),
      check('G4', act.identity, 'date', 'pending', 'blocking', 'Comprobar fecha del acto y referencia exacta.', act.evidence.result),
      check('G4', act.identity, 'readable-source', 'pending', 'blocking', 'Una referencia legible no acredita contenido ni disponibilidad.', Object.values(act.evidence).flat()),
      check('G4', act.identity, 'exact-act-and-citations', 'pending', 'blocking', 'Originales del piloto R4 no recuperados; referencias no prueban el texto exacto.', act.evidence.act),
      check('G5', act.identity, 'legal-status', 'pending', 'blocking', 'Revisar ámbito, versión y fechas por separado.', act.evidence.legal),
      check('G6', act.identity, 'citizen-explanation', 'pending', 'blocking', 'Cotejo semántico de explicación, colectivos y condiciones pendiente.', act.evidence.act),
      check('G5', act.identity, 'effect', 'pending', 'blocking', 'No inferir un efecto jurídico del resultado parlamentario.', act.evidence.legal),
      check('G6', act.identity, 'conditions', 'pending', 'review', 'Determinar si las condiciones o excepciones cambian el sentido del acto.', act.evidence.act),
      check('G6', act.identity, 'collectives', 'pending', 'blocking', 'Comprobar el alcance del acto exacto.', act.evidence.collectives),
      check('G7', act.identity, 'regression', 'pending', 'review', 'La evidencia CI debe asociarse a la revisión exacta por separado.'),
      check('G8', act.identity, 'authorization', 'pending', 'blocking', 'No existe aprobación de contenido, autorización de entrega ni publicación.'),
    ]);
    if (new Set(checks.map(item => item.id)).size !== checks.length) throw Error('Control R4 duplicado.');
    const blocked = proposal.acts.some(act => act.scope !== 'included' || act.missingEssential.length > 0);
    const deferred = proposal.acts.some(act => act.eligibility.deferred);
    const data = {
      schemaVersion: 1, proposalHash, baseSha: pilot.sourceCut.revision, policy: pilot.sourceCut.policy,
      validatorRevision: reconstructionRevision, evidenceFingerprint: proposal.evidenceFingerprint,
      reviewerKind: 'automatic-structural-only', reviewedAt: pilot.sourceCut.day,
      checks, decision: deferred ? 'deferred' : blocked ? 'needs-evidence' : 'pending-semantic-review',
      limitations: ['Reconstrucción nueva, no originales de R4.', 'No se ha efectuado cotejo semántico independiente.',
        'Los avisos son un subconjunto derivado de R3, no implementación exhaustiva de WA01.',
        'No se ha validado una cita literal nueva ni se ha invocado IA.'],
      nextActions: proposal.acts.map(act => ({ identity: act.identity, sourceAction: act.action, eligibility: act.eligibility,
        action: act.eligibility.deferred ? null : act.scope !== 'included' || act.missingEssential.length > 0
          ? act.action : { code: 'semantic-review', owner: 'PM-10' } })),
      authorization: null,
    };
    return { ...data, reportHash: fingerprint(data) };
  });
  return { schemaVersion: 1, revision: reconstructionRevision, sourceCut: pilot.sourceCut,
    coverage: { annualTotal: pilot.annualTotal, combinedTotal: pilot.combinedTotal, included: pilot.stocks.included,
      excluded: pilot.stocks.excluded, pending: pilot.stocks.pending },
    proposals, reports,
    metrics: { cases: proposals.length, acts: proposals.flatMap(p => p.acts).length,
      reproduced: proposals.flatMap(p => p.acts).filter(act => act.draft !== null).length,
      needsEvidence: reports.filter(r => r.decision === 'needs-evidence').length,
      pendingReview: reports.filter(r => r.decision === 'pending-semantic-review').length,
      deferred: reports.filter(r => r.decision === 'deferred').length,
      accepted: 0, authorized: 0, integrated: 0, published: 0 },
  };
}

/** Read the same pinned inputs as R3, without network, persistence, approval or delivery. */
export async function readReconstructedReview(day?: string) {
  const pilot = await readEditorialPilot(day);
  const head = () => execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const inputs = pilot.sourceCut.inputs;
  async function read(path: string) {
    const text = await readFile(path, 'utf8');
    if (!Object.hasOwn(inputs, path) || digest(text) !== inputs[path]) throw Error('Corte R4 distinto de R3: ' + path);
    return text;
  }
  const readData = (path: string) => read('public/data/' + path);
  const [catalog, register, inventory, states] = await Promise.all([
    readCatalog(async path => JSON.parse(await readData(path))),
    readCongressRegister(readData), readParliamentaryCut(readData),
    loadAuditStates(() => read('docs/DAILY_AUDIT_STATE.json')),
  ]);
  const result = projectReconstructedReview(pilot, catalog, inventory, register.votes, states);
  await Promise.all(Object.keys(inputs).map(read));
  if (head() !== pilot.sourceCut.revision) throw Error('Revisión R4 distinta de R3.');
  return result;
}

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { congressSourceKey, readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { fichaPolicy, recentAcquisitionDay } from '../../shared/model/ficha-policy.ts';
import { congressVotes } from '../../src/data/congress-votes';
import type { CongressVote } from '../../src/data/congress-votes';
import { selectPublicVotes } from '../../src/data/public-vote-selection';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { documentedInitiative } from '../../src/data/documented-initiative';
import { readableSourceUrls } from '../../src/data/readable-sources';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { auditorTriage, congressProductivity, loadAuditStates } from '../ai/productivity.ts';
import type { AuditStates } from '../ai/productivity.ts';
import { madridDay } from '../history/period.ts';

type CongressArgs = Parameters<typeof congressVotes>;
type Inventory = Awaited<ReturnType<typeof readParliamentaryCut>>;
type Catalog = Awaited<ReturnType<typeof readCatalog>>;

const directions = ['for', 'against', 'abstentions'] as const;
const unique = (values: readonly string[]) => [...new Set(values)].sort();
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const auditPath = 'docs/DAILY_AUDIT_STATE.json';

function documentaryReview(vote: CongressVote, inventory: Inventory, catalog: Catalog) {
  const registered = 'register' in vote.record ? vote.record.register : undefined;
  const explanation = vote.explanation;
  const fact = explanation?.fact?.outcome === vote.outcome ? explanation?.fact : undefined;
  const initiative = documentedInitiative(vote, inventory.initiatives);
  const summary = citizenVoteSummary(vote, inventory.initiatives);
  const legal = voteLegalStatus(vote, inventory, catalog);
  const references = (entries: readonly string[]) => entries.map(id => catalog.release.evidence.find(entry => entry.id === id)?.url);
  const inventoryReferences = (entries: readonly string[]) => entries.map(id => inventory.evidence.find(entry => entry.id === id)?.url);
  const actSources = readableSourceUrls([
    ...fact?.sources ?? [], fact?.resultSource, explanation?.publicationExcerpt?.url,
    ...inventoryReferences(initiative?.proposed?.evidenceIds ?? []),
    ...vote.changes.flatMap(change => references(change.references)),
  ]);
  const evidence = {
    act: unique(actSources),
    result: unique(readableSourceUrls([vote.officialUrl, fact?.resultSource, registered?.detailUrl])),
    groups: unique(readableSourceUrls(vote.groups.flatMap(group => group.sources ?? []))),
    collectives: unique(readableSourceUrls([summary.affectedSource, ...actSources])),
    legal: unique(legal.flatMap(item => item.sources)),
  };
  const sources = unique([...readableSourceUrls(vote.sourceUrls), ...Object.values(evidence).flat()]);
  const missingEssential: string[] = [];
  const missingComplementary: string[] = [];
  const assent = registered?.byAssent === 'yes' && vote.outcome === 'approved' && evidence.result.length > 0;
  const recounted = directions.every(key => vote.tallies[key] !== null);
  if (!vote.identity && !evidence.result.length) missingEssential.push('identity');
  if (!vote.title.trim()) missingEssential.push('title');
  if (!vote.date) missingEssential.push('date');
  if (vote.outcome === 'unknown' || !evidence.result.length) missingEssential.push('formal-result');
  if (!assent || recounted) {
    if (!recounted) missingEssential.push('tallies');
    if (!vote.groups.length || !directions.every(key => vote.groups.every(group => group.tallies[key] !== null) &&
      vote.groups.reduce((total, group) => total + (group.tallies[key] ?? 0), 0) === vote.tallies[key])) {
      missingEssential.push('group-tallies');
    }
  }
  if (explanation?.detailPending || !actSources.length || summary.verification.level === 'pending') {
    missingEssential.push('exact-act', 'citizen-explanation');
  }
  if (!summary.affectedSource && !initiative?.collectiveIds.length &&
      !vote.changes.some(change => change.collectives.length && change.verification === 'verificado-documentalmente')) {
    missingEssential.push('collectives');
  }
  if (!sources.length) missingEssential.push('readable-source');
  if (!legal.some(item => item.status !== 'unknown' && item.sources.length)) missingEssential.push('legal-status');
  if (!summary.comparison) missingComplementary.push('comparison');
  if (!vote.seats) missingComplementary.push('historical-composition');
  if (!legal.some(item => item.dates.length > 1)) missingComplementary.push('full-legal-history');

  const dossier = initiative?.dossier ?? (fact?.resultSource ? fact.dossier : undefined) ??
    (registered?.initiativeUrl && registered.dossier &&
      new URL(registered.initiativeUrl).searchParams.get('_iniciativas_id') === registered.dossier ? registered.dossier : undefined);
  return { dossierKey: dossier ? vote.legislature + ':congreso:' + dossier : null,
    evidence, sources, missingEssential, missingComplementary };
}

/** Project the existing selection and audit policies without writing or creating editorial transitions. */
export function projectEditorialPilot(catalog: Catalog, inventory: Inventory, register: CongressArgs[2], states: AuditStates, day: string) {
  const args: CongressArgs = [catalog.release.changes, inventory, register, catalog.release.evidence];
  const allVotes = congressVotes(...args);
  const selection = selectPublicVotes(allVotes, register, inventory);
  const included = new Set(selection.votes.map(vote => vote.identity ?? vote.id));
  const annual = congressProductivity(register ?? [], day, states);
  const annualById = new Map(annual.candidates.map(item => [item.id, item]));
  const firstSeenById = new Map((register ?? []).map(row => [congressSourceKey(row.url)?.id, row.firstRecordedOn ?? row.date]));
  if (annualById.size !== annual.candidates.length) throw new Error('Identidad repetida en el registro anual.');
  const claimed = new Map<string, string>();
  const identities = new Set<string>();

  const rows = allVotes.map(vote => {
    const identity = vote.identity ?? vote.id;
    if (identities.has(identity)) throw new Error('Identidad editorial repetida: ' + identity);
    identities.add(identity);
    const aliases = unique([identity, vote.id, ...vote.aliases]);
    for (const alias of aliases) {
      if (claimed.has(alias)) throw new Error('Alias editorial ambiguo: ' + alias);
      claimed.set(alias, identity);
    }
    const reviewed = aliases.filter(alias => Object.hasOwn(states, alias));
    if (reviewed.length > 1) throw new Error('Estados operativos ambiguos: ' + identity);
    const annualRow = annualById.get(identity);
    const state = states[reviewed[0] ?? identity];
    const selectorDecision = selection.excluded.get(identity);
    if (!selectorDecision && !included.has(identity)) throw new Error('Acto sin decisión editorial: ' + identity);
    const scope = selectorDecision?.state ?? 'included';
    const selectorReason = selectorDecision?.reason || annualRow?.scopeReason || null;
    const reason = scope === 'included' ? 'Acto incluido por el selector público.' : selectorReason;
    if (!reason) throw new Error('Decisión sin motivo: ' + identity);
    const dossierReview = documentaryReview(vote, inventory, catalog);
    const fact = vote.explanation?.fact;
    const documentedMaterial = Boolean(fact?.resultSource && fact.outcome === vote.outcome && !fact.contentPending &&
      !vote.explanation?.detailPending && dossierReview.evidence.act.length);
    const evidenceDay = annualRow?.newEvidenceOn ?? null;
    const audit = auditorTriage(state, day, evidenceDay);
    const deferral = state?.sourceDeferralUntil && state.sourceDeferralUntil > day ? state.sourceDeferralUntil : null;
    const reviewDeferred = audit === 'deferred' || audit === 'already-reviewed-today';
    const deferred = scope !== 'excluded' && (Boolean(deferral) || reviewDeferred);
    const firstSeenOn = firstSeenById.get(identity) ?? vote.date;
    const recent = recentAcquisitionDay(day, vote.date) || recentAcquisitionDay(day, firstSeenOn);
    const kind = scope === 'included' ? 'enrichment' : scope === 'pending' ? 'potential-addition' : null;
    const scopeReview = documentedMaterial || annualRow?.action === 'scope-review';
    const readyForPilot = scope === 'included' && !deferred && dossierReview.missingEssential.length === 0;
    const action = scope === 'excluded' ? { code: 'retain-exclusion', owner: 'PM-09' } :
      scope === 'pending' ? scopeReview ? { code: 'verify-material-scope', owner: 'PM-09' } :
        { code: 'locate-essential-evidence', owner: 'PM-11' } :
      dossierReview.missingEssential.length ? { code: 'check-essential-fields', owner: 'PM-10' } :
        { code: 'consider-private-editorial-sample', owner: 'PM-10' };
    return { identity, route: vote.id, aliases, date: vote.date, firstSeenOn, scope, reason, selectorReason, kind, ...dossierReview,
      evidenceFingerprint: hash(JSON.stringify(dossierReview.evidence)), readyForPilot, action,
      eligibility: { deferred, audit, sourceDeferredUntil: deferral, reviewEligibleOn: state?.nextEligibleOn ?? null },
      priority: { recent, newEvidenceOn: evidenceDay, documentedMaterial } };
  }).sort((a, b) => Number(a.eligibility.deferred) - Number(b.eligibility.deferred) ||
    Number(b.priority.recent) - Number(a.priority.recent) ||
    (b.priority.newEvidenceOn ?? '').localeCompare(a.priority.newEvidenceOn ?? '') ||
    Number(b.priority.documentedMaterial) - Number(a.priority.documentedMaterial) ||
    a.firstSeenOn.localeCompare(b.firstSeenOn) || a.identity.localeCompare(b.identity));

  const stocks = { ...selection.counts, eligibleForPilot: 0, deferred: 0, potentialAdditions: 0,
    additionsReady: 0, existingReadyForSample: 0, exclusionsJustified: 0 };
  const actions: Record<string, number> = {};
  for (const row of rows) {
    if (row.eligibility.deferred) stocks.deferred++;
    if (row.kind === 'potential-addition') stocks.potentialAdditions++;
    if (row.readyForPilot) {
      stocks.eligibleForPilot++;
      if (row.kind === 'potential-addition') stocks.additionsReady++;
      if (row.kind === 'enrichment') stocks.existingReadyForSample++;
    }
    if (row.scope === 'excluded' && row.reason) stocks.exclusionsJustified++;
    if (row.scope !== 'excluded' && !row.eligibility.deferred) {
      actions[row.action.code] = (actions[row.action.code] ?? 0) + 1;
    }
  }
  const annualTotal = annualById.size;
  const combinedTotal = rows.length;
  if ([...annualById.keys()].some(id => !identities.has(id)) ||
      combinedTotal !== stocks.included + stocks.excluded + stocks.pending ||
      annualTotal !== annual.counts.included + annual.counts.excluded + annual.counts.pending) {
    throw new Error('Los universos editoriales no se reconcilian.');
  }
  return {
    stocks, actions, combinedTotal, annualTotal,
    annualSelection: { included: annual.counts.included, excluded: annual.counts.excluded, pending: annual.counts.pending },
    transitions: { drafts: null, validations: null, approvals: null, integrations: null, publications: null },
    rows,
  };
}

export async function readEditorialPilot(day = madridDay()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || new Date(day).toISOString().slice(0, 10) !== day) {
    throw new Error('Fecha de corte inválida.');
  }
  const head = () => execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const revision = head();
  const inputs = new Map<string, Promise<string>>();
  function read(path: string) {
    let result = inputs.get(path);
    if (!result) {
      result = readFile(path, 'utf8');
      inputs.set(path, result);
    }
    return result;
  }
  const readData = (path: string) => read('public/data/' + path);
  const [catalog, register, inventory, states] = await Promise.all([
    readCatalog(async path => JSON.parse(await readData(path))),
    readCongressRegister(readData),
    readParliamentaryCut(readData),
    loadAuditStates(() => read(auditPath)),
  ]);
  const projection = projectEditorialPilot(catalog, inventory, register.votes, states, day);
  const hashes = await Promise.all([...inputs.keys()].sort().map(async path => {
    const before = await read(path);
    if (before !== await readFile(path, 'utf8')) throw new Error('El corte cambió durante la lectura: ' + path);
    return [path, hash(before)];
  }));
  if (revision !== head()) throw new Error('La revisión cambió durante la lectura.');
  return { schemaVersion: 1, sourceCut: { revision, day, checkedOn: register.index.checkedOn,
    policy: fichaPolicy.revision, inputs: Object.fromEntries(hashes) }, ...projection };
}

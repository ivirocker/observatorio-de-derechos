import type { Catalog, Change, Release, Statement } from '../model/catalog.ts';
import { releasePath } from '../model/catalog.ts';
import type { Dataset, LegalDate, LegalNorm, OfficialEvidence } from '../model/dataset.ts';
import { assessChange } from '../analysis/assessment.ts';
import { parseManifest, parseRelease } from '../validation/catalog.ts';
import { changeDates, indexById, parseDatasetManifest, readDataset } from '../validation/dataset.ts';
import type { ReadJson } from '../validation/dataset.ts';
import { object } from '../validation/fields.ts';

const institutions: Record<OfficialEvidence['institution'], string> = {
  boe: 'Agencia Estatal Boletín Oficial del Estado',
  congress: 'Congreso de los Diputados',
  senate: 'Senado de España',
  eu: 'Unión Europea',
  regional: 'Institución autonómica',
};
const jurisdictions: Record<string, string> = { es: 'España', 'es-pv': 'País Vasco' };
const validityLabels: Record<LegalNorm['status'], string> = {
  'in-force': 'Vigente en la fecha de revisión',
  'partly-in-force': 'Vigencia parcial',
  repealed: 'Derogada en la fecha de revisión',
  'not-yet-effective': 'Pendiente de entrada en vigor',
  unknown: 'Vigencia pendiente de revisión',
};
const directionalLabels = { expansion: 'Ampliación', restriction: 'Restricción', unchanged: 'Sin cambio acreditado' };
const statusLabels = { verified: 'Verificado', pending: 'Pendiente de evaluación', ambiguous: 'Ambiguo', 'not-applicable': 'No aplicable' };

function get<T>(index: ReadonlyMap<string, T>, id: string): T {
  const value = index.get(id);
  if (!value) throw new Error('Falta una referencia validada: ' + id + '.');
  return value;
}

function known(fact: LegalDate): string {
  if (fact.state !== 'known') throw new Error('Falta una fecha verificada.');
  return fact.date;
}

function statement(original: { text: string; evidenceIds: string[] }): Statement {
  return { text: original.text, references: original.evidenceIds };
}

export function projectDataset(dataset: Dataset): Catalog {
  const { tables, manifest } = dataset;
  const laws = indexById(tables.laws, 'normas');
  const categories = indexById(tables.categories, 'categorías');
  const collectives = indexById(tables.collectives, 'colectivos');
  const articles = indexById(tables.articles, 'artículos');
  const votes = indexById(tables.votes, 'votaciones');
  const parties = indexById(tables.parties, 'partidos');
  const groups = indexById(tables.groups, 'grupos parlamentarios');
  const evidence = indexById(tables.evidence, 'evidencias');
  const publicEvidence: Release['evidence'] = tables.evidence.map((entry) => ({
    ...entry, institution: institutions[entry.institution],
  }));
  const changes: Change[] = [];

  for (const shard of dataset.shards) {
    const analyses = new Map(shard.analyses.map((entry) => [entry.changeId, entry]));
    for (const change of shard.changes) {
      if (change.verification.status !== 'verified' || !change.summary || !change.before || !change.after) continue;
      const law = get(laws, change.lawId);
      const dates = changeDates(change, law);
      const analysis = analyses.get(change.id);
      const { effects, byCollective, ...overall } = assessChange(change, analysis);
      const assessment = {
        ...overall, byCollective: byCollective.map((item) => ({ ...item, name: get(collectives, item.collectiveId).name })),
      };
      const scopedImpacts: Change['scopedImpacts'] = effects.map((effect) => ({
        id: effect.id, collectives: effect.collectiveIds.map((id) => get(collectives, id).name),
        documentaryStatus: effect.documentaryStatus,
        status: statusLabels[effect.status], direction: effect.direction ? directionalLabels[effect.direction] : 'Sin determinar',
        explanation: effect.justification, references: effect.evidenceIds, method: effect.method,
        comparison: effect.comparison ? { ...effect.comparison, article: get(articles, effect.comparison.articleId).label } : null,
      }));
      const impactEffects: Change['impactEffects'] = effects.flatMap(({ direction, justification, evidenceIds }) =>
        direction === 'expansion' || direction === 'restriction'
          ? [{ text: justification, references: evidenceIds, direction: direction === 'expansion' ? 'ampliación' : 'restricción' }] : []);
      const documentedActions: Change['documentedActions'] = (change.actions ?? []).map(({ id, role, actor, eventOn, statement, verification }) => ({
        id, role, actor, eventOn, text: statement.text, references: [...new Set([...statement.evidenceIds, ...verification.evidenceIds])],
      }));
      const linkedVotes: Change['votes'] = change.voteIds.map((id) => {
        const vote = get(votes, id);
        const reference = vote.verification.evidenceIds.find((entry) => {
          const { institution, kind, documentDate } = get(evidence, entry);
          return kind === 'parliamentary-record' && institution === vote.chamber && documentDate === vote.heldOn;
        });
        if (!reference || vote.tallies.cast === null || vote.tallies.for === null || vote.tallies.against === null) {
          throw new Error('Votación sin acta o recuento verificado.');
        }
        const breakdown = vote.breakdowns.map(({ groupId, tallies, evidenceIds }) => {
          const group = get(groups, groupId);
          const affiliations = group.affiliations.filter(({ from, until }) => from <= vote.heldOn && (until === null || until >= vote.heldOn));
          const partyNames = affiliations.map(({ partyId }) => get(parties, partyId).name);
          return { name: group.name, parties: [...new Set(partyNames)], for: tallies.for, against: tallies.against,
            abstentions: tallies.abstentions, references: evidenceIds,
            affiliationReferences: [...new Set(affiliations.flatMap((item) => item.evidenceIds))] };
        });
        return {
          id: vote.id, legislature: vote.legislature.toUpperCase(), sessionKey: vote.sessionKey,
          itemKey: vote.itemKey, evidenceIds: vote.verification.evidenceIds,
          parties: [...new Set(breakdown.flatMap((row) => row.parties))], groups: breakdown,
          chamber: institutions[vote.chamber], stage: vote.stage, subject: vote.subject, outcome: vote.outcome,
          date: vote.heldOn,
          total: vote.tallies.cast,
          for: vote.tallies.for,
          against: vote.tallies.against,
          abstentions: vote.tallies.abstentions,
          reference,
        };
      });
      const references = [...new Set([
        ...change.verification.evidenceIds,
        ...law.verification.evidenceIds,
        ...change.summary.evidenceIds, ...change.before.evidenceIds, ...change.after.evidenceIds,
        ...Object.values(dates).flatMap(({ evidenceIds }) => evidenceIds),
        ...linkedVotes.flatMap(({ reference, groups: rows }) => [reference,
          ...(rows ?? []).flatMap((row) => [...row.references, ...row.affiliationReferences])]),
        ...effects.flatMap(({ evidenceIds }) => evidenceIds),
        ...documentedActions.flatMap(({ references }) => references),
        ...(analysis?.verification.evidenceIds ?? []), ...(analysis?.conclusion?.evidenceIds ?? []),
      ])];

      const effectiveOn = known(dates.entryIntoForce);
      const repealedOn = dates.repeal.state === 'known' ? dates.repeal.date : null;
      const reviewedOn = change.verification.reviewedOn;
      let legalStatus = law.status;
      if (repealedOn && repealedOn <= reviewedOn) legalStatus = 'repealed';
      else if (effectiveOn > reviewedOn) legalStatus = 'not-yet-effective';

      changes.push({
        id: change.id, title: change.title, summary: change.summary.text,
        category: get(categories, change.categoryId).name, categoryId: change.categoryId,
        collectives: change.collectiveIds.map((id) => get(collectives, id).name), collectiveIds: change.collectiveIds,
        legalReference: law.officialRef, lawTitle: law.title, lawRank: law.rank, legalStatus,
        affectedArticles: [...new Set(change.affected.map(({ articleId }) => get(articles, articleId).label))],
        jurisdiction: jurisdictions[law.jurisdiction] ?? law.jurisdiction,
        responsibleInstitution: law.authority,
        approvedOn: known(dates.approval), publishedOn: known(dates.publication),
        effectiveOn, repealedOn, reviewedOn,
        verification: 'verificado-documentalmente', validity: validityLabels[legalStatus],
        before: statement(change.before), after: statement(change.after),
        impactEffects, scopedImpacts, assessment,
        impactAssessment: assessment.classification === 'Pendiente de evaluación' ? undefined : assessment.classification,
        impactNote: !analysis ? 'El impacto queda pendiente de evaluación.' :
          analysis.verification.status === 'verified' ? (analysis.conclusion?.text ?? '') : analysis.verification.reason,
        votes: linkedVotes, references, approvalReferences: dates.approval.evidenceIds, documentedActions,
        milestones: (['approval', 'publication', 'entryIntoForce', 'repeal'] as const).flatMap((kind) => {
          const value = dates[kind];
          return value.state === 'known' ? [{ kind, date: value.date, references: value.evidenceIds }] : [];
        }),
      });
    }
  }

  const coverageNames = { boe: 'BOE', congress: 'Congreso', senate: 'Senado', eu: 'Unión Europea', regional: 'Fuente autonómica' };
  const displayEvidence = indexById(publicEvidence, 'fuentes públicas');
  const coverage: Catalog['coverage'] = dataset.history.coverage.map((indicator) => {
    const proofId = indicator.verification.evidenceIds[0];
    return {
      id: indicator.id, institution: coverageNames[indicator.institution],
      category: indicator.categoryId ? get(categories, indicator.categoryId).name : null,
      periodStart: indicator.periodStart, periodEnd: indicator.periodEnd, status: indicator.status, note: indicator.note,
      includedCount: indicator.includedChangeIds.length, expectedCount: indicator.expectedCount,
      verification: statusLabels[indicator.verification.status],
      source: proofId ? get(displayEvidence, proofId) : null,
    };
  });
  return { manifest, coverage, history: dataset.history,
    release: { schemaVersion: 2, dataVersion: manifest.dataVersion, changes, evidence: publicEvidence } };
}

export async function readCatalog(read: ReadJson): Promise<Catalog> {
  const raw = await read('manifest.json');
  if (object(raw, 'manifiesto').schemaVersion === 1) {
    const manifest = parseManifest(raw);
    return { manifest, release: parseRelease(await read(releasePath(manifest)), manifest) };
  }
  return projectDataset(await readDataset(parseDatasetManifest(raw), read));
}

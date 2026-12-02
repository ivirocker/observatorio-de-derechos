import type { Catalog, Change, Release, Statement } from '../model/catalog.ts';
import { releasePath } from '../model/catalog.ts';
import type { Dataset, LegalDate, LegalNorm, OfficialEvidence } from '../model/dataset.ts';
import { classifyImpact } from '../analysis/impact.ts';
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
const directionalLabels = { expansion: 'Ampliación', restriction: 'Restricción', unchanged: 'Sin cambio acreditado', undetermined: 'Sin determinar' };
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
      const effectIds = new Set<string>();
      const impactEffects: Change['impactEffects'] = [];
      const scopedImpacts: NonNullable<Change['scopedImpacts']> = [];
      for (const impact of analysis?.impacts ?? []) {
        const { verification, direction } = impact;
        scopedImpacts.push({
          id: impact.id,
          collectives: impact.collectiveIds.map((id) => get(collectives, id).name),
          status: statusLabels[verification.status],
          direction: directionalLabels[direction],
          explanation: verification.status === 'verified' ? (impact.statement?.text ?? '') : verification.reason,
          references: verification.status === 'verified'
            ? [...new Set([...verification.evidenceIds, ...(impact.statement?.evidenceIds ?? [])])]
            : verification.evidenceIds,
        });
        if (verification.status === 'verified' && impact.statement && (direction === 'expansion' || direction === 'restriction')) {
          impactEffects.push({
            ...statement(impact.statement), direction: direction === 'expansion' ? 'ampliación' : 'restricción',
          });
        }
        for (const id of [...verification.evidenceIds, ...(impact.statement?.evidenceIds ?? [])]) effectIds.add(id);
      }
      const linkedVotes: Change['votes'] = change.voteIds.map((id) => {
        const vote = get(votes, id);
        const reference = vote.verification.evidenceIds.find((entry) => {
          const { institution, kind, documentDate } = get(evidence, entry);
          return kind === 'parliamentary-record' && institution === vote.chamber && documentDate === vote.heldOn;
        });
        if (!reference || vote.tallies.cast === null || vote.tallies.for === null || vote.tallies.against === null) {
          throw new Error('Votación sin acta o recuento verificado.');
        }
        return {
          chamber: institutions[vote.chamber], stage: vote.stage,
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
        ...linkedVotes.map(({ reference }) => reference), ...effectIds,
        ...(analysis?.verification.evidenceIds ?? []), ...(analysis?.conclusion?.evidenceIds ?? []),
      ])];

      const effectiveOn = known(dates.entryIntoForce);
      const repealedOn = dates.repeal.state === 'known' ? dates.repeal.date : null;
      const reviewedOn = change.verification.reviewedOn;
      let validity = validityLabels[law.status];
      if (change.milestones) {
        validity = validityLabels['in-force'];
        if (effectiveOn > reviewedOn) validity = validityLabels['not-yet-effective'];
        if (repealedOn && repealedOn <= reviewedOn) validity = validityLabels.repealed;
      }

      changes.push({
        id: change.id, title: change.title, summary: change.summary.text,
        category: get(categories, change.categoryId).name,
        collectives: change.collectiveIds.map((id) => get(collectives, id).name),
        legalReference: law.officialRef,
        affectedArticles: [...new Set(change.affected.map(({ articleId }) => get(articles, articleId).label))],
        jurisdiction: jurisdictions[law.jurisdiction] ?? law.jurisdiction,
        responsibleInstitution: law.authority,
        approvedOn: known(dates.approval), publishedOn: known(dates.publication),
        effectiveOn, repealedOn, reviewedOn,
        verification: 'verificado-documentalmente', validity,
        before: statement(change.before), after: statement(change.after),
        impactEffects, scopedImpacts,
        impactAssessment: analysis?.verification.status === 'verified' &&
          (analysis.impacts.length > 0 && analysis.impacts.every(({ verification }) => verification.status === 'verified'))
          ? (impactEffects.length ? classifyImpact(impactEffects) : 'Sin cambio direccional acreditado')
          : undefined,
        impactNote: !analysis ? 'El impacto queda pendiente de evaluación.' :
          analysis.verification.status === 'verified' ? (analysis.conclusion?.text ?? '') : analysis.verification.reason,
        votes: linkedVotes, references,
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
      includedCount: indicator.includedChangeIds.length, source: proofId ? get(displayEvidence, proofId) : null,
    };
  });
  return { manifest, coverage, release: { schemaVersion: 2, dataVersion: manifest.dataVersion, changes, evidence: publicEvidence } };
}

export async function readCatalog(read: ReadJson): Promise<Catalog> {
  const raw = await read('manifest.json');
  if (object(raw, 'manifiesto').schemaVersion === 1) {
    const manifest = parseManifest(raw);
    return { manifest, release: parseRelease(await read(releasePath(manifest)), manifest) };
  }
  return projectDataset(await readDataset(parseDatasetManifest(raw), read));
}

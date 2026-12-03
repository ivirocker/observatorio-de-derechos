import {
  compareVersions, datasetManifestSchema, historyPath, historySchema, shardPath, shardSchema,
  tablesPath, tablesSchema,
} from '../model/dataset.ts';
import type {
  Dataset, DatasetManifest, LegalAnalysis, LegalDate, LegalNorm, OfficialEvidence, ParliamentaryVote, RightsChange, Verification,
} from '../model/dataset.ts';
import { distinct, invalid } from './schema.ts';

type Identified = { id: string };
export type ReadJson = (relativePath: string) => Promise<unknown>;
type ValidationMode = 'publication' | 'editorial';

export function indexById<T extends Identified>(rows: readonly T[], path: string): Map<string, T> {
  distinct(rows, ({ id }) => id, path);
  return new Map(rows.map((entry) => [entry.id, entry]));
}

function mustFind<T>(index: ReadonlyMap<string, T>, id: string, path: string): T {
  return index.get(id) ?? invalid(path, 'referencia inexistente ' + id + '.');
}

function key(...parts: string[]): string {
  return JSON.stringify(parts.map((part) => part.trim().normalize('NFKC').toLowerCase()));
}

function known(fact: LegalDate): string | null {
  return fact.state === 'known' ? fact.date : null;
}

function chronology(start: string | null, end: string | null, path: string, exclusive = false): void {
  if (start && end && (exclusive ? start >= end : start > end)) invalid(path, 'intervalo cronológico incoherente.');
}

function requireVerified(value: Verification, path: string): void {
  if (value.status !== 'verified') invalid(path, 'la referencia debe estar verificada.');
}

function orderedLinks(nextById: ReadonlyMap<string, string | null>, path: string): void {
  const checked = new Set<string>();
  for (const id of nextById.keys()) {
    const pending = new Set<string>();
    for (let cursor: string | null = id; cursor && !checked.has(cursor); cursor = nextById.get(cursor) ?? null) {
      if (pending.has(cursor)) invalid(path, 'ciclo en ' + cursor + '.');
      pending.add(cursor);
    }
    for (const entry of pending) checked.add(entry);
  }
}

export function parseDatasetManifest(value: unknown): DatasetManifest {
  const manifest = datasetManifestSchema(value, 'manifiesto');
  chronology(manifest.scopeStart, manifest.reviewedOn, 'manifiesto');
  chronology(manifest.reviewedOn, manifest.dataVersion.slice(0, 10), 'versión del manifiesto');
  if (manifest.previousDataVersion && compareVersions(manifest.previousDataVersion, manifest.dataVersion) >= 0) {
    invalid('manifiesto.previousDataVersion', 'la revisión anterior debe preceder a la actual.');
  }
  if (manifest.changeYears.some((year, index) => {
    const previous = manifest.changeYears[index - 1];
    return year > Number(manifest.reviewedOn.slice(0, 4)) || (previous !== undefined && previous >= year);
  })) invalid('manifiesto.changeYears', 'los años deben ser únicos, crecientes y estar dentro del corte.');
  return manifest;
}

interface References {
  proofs: (ids: readonly string[], path: string, reviewedOn: string) => OfficialEvidence[];
  review: (item: Verification, path: string) => OfficialEvidence[];
  fact: (item: LegalDate, path: string, reviewedOn: string) => OfficialEvidence[];
}

function validateDates(dates: LegalNorm['milestones'], reviewedOn: string, ref: References, path: string) {
  const proofs = {
    approval: ref.fact(dates.approval, path + '.approval', reviewedOn),
    publication: ref.fact(dates.publication, path + '.publication', reviewedOn),
    entryIntoForce: ref.fact(dates.entryIntoForce, path + '.entryIntoForce', reviewedOn),
    repeal: ref.fact(dates.repeal, path + '.repeal', reviewedOn),
  };
  chronology(known(dates.approval), known(dates.publication), path);
  chronology(known(dates.publication), reviewedOn, path + '.publication');
  chronology(known(dates.entryIntoForce), known(dates.repeal), path + '.repeal');
  // La fecha de efectos puede preceder a la de publicación en los casos documentados.
  for (const field of ['publication', 'entryIntoForce', 'repeal'] as const) {
    if (dates[field].state === 'known' && !proofs[field].some(({ kind }) => kind === 'official-publication')) {
      invalid(path + '.' + field, 'la fecha exige una publicación oficial.');
    }
  }
}

function verifiedDates(dates: LegalNorm['milestones'], path: string): void {
  for (const field of ['approval', 'publication', 'entryIntoForce'] as const) {
    if (dates[field].state !== 'known') invalid(path + '.' + field, 'falta una fecha verificada.');
  }
}

function anchoredPublication(norm: LegalNorm, proof: OfficialEvidence): boolean {
  if (proof.kind !== 'official-publication' || key(proof.documentRef) !== key(norm.officialRef)) return false;
  if (!/^BOE-A-\d{4}-\d+$/.test(norm.officialRef)) return true;
  if (proof.institution !== 'boe') return false;
  const url = new URL(proof.url);
  const direct = (url.pathname === '/buscar/doc.php' || url.pathname === '/diario_boe/txt.php') &&
    url.searchParams.get('id') === norm.officialRef;
  return direct || url.pathname.endsWith('/pdfs/' + norm.officialRef + '.pdf');
}

function validateLaw(norm: LegalNorm, ref: References, sourceById: ReadonlyMap<string, OfficialEvidence>) {
  const { id, milestones, verification } = norm;
  const path = 'norma ' + id;
  ref.review(verification, path);
  validateDates(milestones, verification.reviewedOn, ref, path);
  const publication = norm.publicationEvidenceId && mustFind(sourceById, norm.publicationEvidenceId, path);
  if (publication && !anchoredPublication(norm, publication)) invalid(path, 'la publicación oficial no acredita esta norma.');
  if (verification.status !== 'verified') return;
  verifiedDates(milestones, path);

  if (
    !publication || !verification.evidenceIds.includes(publication.id) ||
    !milestones.publication.evidenceIds.includes(publication.id) || norm.status === 'unknown'
  ) invalid(path, 'la norma verificada requiere publicación oficial propia y vigencia determinada.');

  const repeal = known(milestones.repeal);
  const effective = known(milestones.entryIntoForce);
  const referenceDate = verification.reviewedOn;
  if (milestones.repeal.state !== 'known' && milestones.repeal.state !== 'not-applicable') {
    invalid(path, 'la derogación requiere fecha verificada o no aplicación documentada.');
  }
  if (milestones.repeal.state === 'not-applicable' && !milestones.repeal.evidenceIds.length) {
    invalid(path, 'falta evidencia para declarar que no aplica una derogación.');
  }
  if ((norm.status === 'repealed') !== Boolean(repeal && repeal <= referenceDate) ||
      (norm.status === 'not-yet-effective') !== Boolean(effective && effective > referenceDate)) {
    invalid(path, 'el estado de vigencia no concuerda con las fechas de referencia.');
  }
}

function validateVote(vote: ParliamentaryVote, ref: References, groups: ReadonlyMap<string, Dataset['tables']['groups'][number]>) {
  const path = 'votación ' + vote.id;
  const records = ref.review(vote.verification, path);
  chronology(vote.heldOn, vote.verification.reviewedOn, path);
  if (vote.stage === 'veto-override' && vote.chamber !== 'congress') {
    invalid(path, 'la votación sobre el veto del Senado corresponde al Congreso.');
  }
  const { cast, for: yes, against, abstentions, other } = vote.tallies;
  const counts = [yes, against, abstentions, other];
  const knownTotal = counts.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  if (cast !== null && (knownTotal > cast || (counts.every((value) => value !== null) && knownTotal !== cast))) {
    invalid(path, 'el desglose no concuerda con el total oficial.');
  }
  if (vote.verification.status === 'verified') {
    if (!records.some(({ institution, kind, documentDate }) =>
      institution === vote.chamber && kind === 'parliamentary-record' && documentDate === vote.heldOn)) {
      invalid(path, 'falta un acta de la cámara y sesión de la votación.');
    }
    if (cast === null || yes === null || against === null || vote.outcome === 'unknown') {
      invalid(path, 'faltan el resultado o los recuentos principales.');
    }
  }
  distinct(vote.breakdowns, ({ groupId }) => groupId, path + '.breakdowns');
  for (const breakdown of vote.breakdowns) {
    const group = mustFind(groups, breakdown.groupId, path);
    if (group.chamber !== vote.chamber || group.legislature !== vote.legislature) {
      invalid(path, 'el grupo pertenece a otra cámara o legislatura.');
    }
    if (vote.verification.status === 'verified') {
      requireVerified(group.verification, path);
    }
    const proof = ref.proofs(breakdown.evidenceIds, path, vote.verification.reviewedOn);
    if (!proof.some(({ institution, kind, documentDate }) => institution === vote.chamber &&
      kind === 'parliamentary-record' && documentDate === vote.heldOn)) {
      invalid(path, 'el desglose por grupo requiere una fuente de la votación.');
    }
    for (const field of ['cast', 'for', 'against', 'abstentions', 'other'] as const) {
      const row = breakdown.tallies[field];
      const aggregate = vote.tallies[field];
      if (row !== null && aggregate !== null && row > aggregate) invalid(path, 'el desglose supera el total de la cámara.');
    }
    const parts = [breakdown.tallies.for, breakdown.tallies.against, breakdown.tallies.abstentions, breakdown.tallies.other];
    if (breakdown.tallies.cast !== null && parts.reduce<number>((sum, part) => sum + (part ?? 0), 0) > breakdown.tallies.cast) {
      invalid(path, 'el desglose del grupo excede su total.');
    }
  }
  for (const field of ['cast', 'for', 'against', 'abstentions', 'other'] as const) {
    const aggregate = vote.tallies[field];
    const grouped = vote.breakdowns.reduce((sum, row) => sum + (row.tallies[field] ?? 0), 0);
    if (aggregate !== null && grouped > aggregate) invalid(path, 'la suma por grupos supera el recuento oficial.');
  }
}

function validateTables(dataset: Dataset, ref: References, sourceById: ReadonlyMap<string, OfficialEvidence>) {
  const { tables } = dataset;
  const laws = indexById(tables.laws, 'normas');
  const articles = indexById(tables.articles, 'artículos');
  const versions = indexById(tables.versions, 'versiones legislativas');
  const categories = indexById(tables.categories, 'categorías');
  const collectives = indexById(tables.collectives, 'colectivos');
  const parties = indexById(tables.parties, 'partidos');
  const groups = indexById(tables.groups, 'grupos');
  const votes = indexById(tables.votes, 'votaciones');

  distinct(tables.evidence, ({ institution, documentRef, kind, locator }) => key(institution, documentRef, kind, locator), 'evidencias');
  distinct(tables.laws, ({ jurisdiction, officialRef }) => key(jurisdiction, officialRef), 'normas');
  distinct(tables.articles, ({ lawId, locator }) => key(lawId, locator), 'artículos');
  distinct(tables.versions, ({ articleId, scopeKey, sourceLawId, published }) =>
    key(articleId, scopeKey, sourceLawId, known(published) ?? ''), 'versiones legislativas');
  distinct(tables.parties, ({ registerKey }) => registerKey, 'partidos');
  distinct(tables.groups, ({ chamber, legislature, groupKey }) => key(chamber, legislature, groupKey), 'grupos');
  distinct(tables.votes, ({ chamber, legislature, sessionKey, itemKey }) =>
    key(chamber, legislature, sessionKey, itemKey), 'votaciones');

  for (const law of laws.values()) validateLaw(law, ref, sourceById);
  for (const article of articles.values()) {
    ref.review(article.verification, article.id);
    const law = mustFind(laws, article.lawId, article.id);
    if (article.verification.status === 'verified') requireVerified(law.verification, article.id);
  }

  const intervals = new Map<string, { start: string; end: string | null; id: string }[]>();
  for (const version of versions.values()) {
    const { id, articleId, scopeKey, sourceLawId, published, effectiveFrom, effectiveUntil, verification } = version;
    const proofs = ref.review(verification, id);
    ref.fact(published, id + '.published', verification.reviewedOn);
    const startProofs = ref.fact(effectiveFrom, id + '.effectiveFrom', verification.reviewedOn);
    ref.fact(effectiveUntil, id + '.effectiveUntil', verification.reviewedOn);
    const article = mustFind(articles, articleId, id);
    const law = mustFind(laws, sourceLawId, id);
    const from = known(effectiveFrom);
    const end = known(effectiveUntil);
    chronology(known(published), verification.reviewedOn, id + '.published');
    chronology(from, end, id, true);
    if (version.previousVersionId) {
      const previous = mustFind(versions, version.previousVersionId, id);
      if (previous.articleId !== articleId || previous.scopeKey !== scopeKey) invalid(id, 'antecedente de otro artículo o ámbito.');
      chronology(known(previous.effectiveFrom), from, id + '.previousVersionId', true);
      chronology(known(previous.effectiveUntil), from, id + '.previousVersionId');
    }
    if (verification.status === 'verified') {
      requireVerified(article.verification, id);
      requireVerified(law.verification, id);
      if (!from || !known(published) || !startProofs.some(({ kind }) => kind === 'official-publication') ||
        !proofs.some((source) => anchoredPublication(law, source)) ||
        (effectiveUntil.state !== 'known' && effectiveUntil.state !== 'not-applicable') || !effectiveUntil.evidenceIds.length) {
        invalid(id, 'la versión requiere vigencia documentada y evidencia de su norma de origen.');
      }
      const identity = key(articleId, scopeKey);
      const list = intervals.get(identity) ?? [];
      list.push({ start: from, end, id });
      intervals.set(identity, list);
    }
  }
  orderedLinks(new Map(tables.versions.map(({ id, previousVersionId }) => [id, previousVersionId])), 'versiones legislativas');
  for (const periods of intervals.values()) {
    periods.sort((a, b) => a.start.localeCompare(b.start));
    for (let index = 1; index < periods.length; index += 1) {
      const previous = periods[index - 1];
      const current = periods[index];
      if (previous && current && (!previous.end || previous.end > current.start)) {
        invalid(current.id, 'solapamiento de versiones verificadas para el mismo ámbito.');
      }
    }
  }

  distinct(tables.collectives, ({ name }) => key(name), 'colectivos');
  distinct(tables.categories, ({ parentId, name }) => key(parentId ?? '', name), 'categorías');
  for (const { id, definedIn } of [...categories.values(), ...collectives.values()]) {
    if (definedIn !== 'DATA_SPEC.md' && !sourceById.has(definedIn)) {
      invalid(id, 'la definición requiere una referencia metodológica u oficial.');
    }
  }
  for (const category of categories.values()) {
    if (category.parentId) mustFind(categories, category.parentId, category.id);
  }
  orderedLinks(new Map(tables.categories.map(({ id, parentId }) => [id, parentId])), 'categorías');

  for (const party of parties.values()) {
    const proofs = ref.review(party.verification, party.id);
    if (party.verification.status === 'verified' && !proofs.some(({ kind }) =>
      kind === 'official-register' || kind === 'parliamentary-record')) invalid(party.id, 'falta evidencia institucional del partido.');
  }
  for (const group of groups.values()) {
    const proofs = ref.review(group.verification, group.id);
    if (group.verification.status === 'verified' && !proofs.some(({ institution, kind }) =>
      institution === group.chamber && (kind === 'official-register' || kind === 'parliamentary-record'))) {
      invalid(group.id, 'falta evidencia del grupo en su cámara.');
    }
    const byParty = new Map<string, Array<(typeof group.affiliations)[number]>>();
    for (const membership of group.affiliations) {
      const party = mustFind(parties, membership.partyId, group.id);
      if (group.verification.status === 'verified') requireVerified(party.verification, group.id);
      chronology(membership.from, membership.until, group.id + '.affiliations', true);
      chronology(membership.from, group.verification.reviewedOn, group.id + '.affiliations');
      if (!ref.proofs(membership.evidenceIds, group.id, group.verification.reviewedOn).some(({ institution, kind }) =>
        institution === group.chamber && (kind === 'official-register' || kind === 'parliamentary-record'))) {
        invalid(group.id, 'la afiliación necesita evidencia de su cámara.');
      }
      const periods = byParty.get(membership.partyId) ?? [];
      periods.push(membership);
      byParty.set(membership.partyId, periods);
    }
    for (const periods of byParty.values()) {
      periods.sort((a, b) => a.from.localeCompare(b.from));
      for (let index = 1; index < periods.length; index += 1) {
        const previous = periods[index - 1];
        const current = periods[index];
        if (previous && current && (!previous.until || previous.until > current.from)) {
          invalid(group.id, 'periodos de afiliación solapados para el mismo partido.');
        }
      }
    }
  }
  for (const vote of votes.values()) validateVote(vote, ref, groups);
  return { laws, articles, versions, categories, collectives, votes };
}

export function changeDates(change: RightsChange, norm: LegalNorm): LegalNorm['milestones'] {
  return change.milestones ?? norm.milestones;
}

function validateActions(change: RightsChange, dates: LegalNorm['milestones'], reviewedOn: string, ref: References) {
  const actions = change.actions ?? [];
  distinct(actions, ({ role, actor, eventOn, statement }) => key(role, actor, eventOn, statement.text), change.id + '.actions');
  for (const action of actions) {
    const { id, eventOn, role, verification, statement } = action;
    requireVerified(verification, id);
    chronology(eventOn, verification.reviewedOn, id);
    chronology(verification.reviewedOn, reviewedOn, id);
    if (role === 'initiative') chronology(eventOn, known(dates.approval), id);
    else chronology(known(dates.approval), eventOn, id);
    ref.review(verification, id);
    const sources = ref.proofs(statement.evidenceIds, id, verification.reviewedOn);
    if (!sources.some(({ kind, institution, documentDate }) => documentDate && documentDate >= eventOn &&
      (role === 'initiative' ? (institution === 'congress' || institution === 'senate' || institution === 'regional') &&
        (kind === 'parliamentary-record' || kind === 'official-register')
        : kind === 'official-publication' || kind === 'official-register'))) {
      invalid(id, 'falta un documento oficial que acredite el acto y su fecha.');
    }
  }
}

function validateComparisons(
  analysis: LegalAnalysis, change: RightsChange, reviewedOn: string, ref: References, mode: ValidationMode,
) {
  const comparisons = analysis.comparisons ?? [];
  if (analysis.comparisons && (!comparisons.length || analysis.impacts.length)) {
    invalid(analysis.id, 'usa comparaciones estructuradas o impactos editoriales previos en un mismo análisis.');
  }
  distinct(comparisons.flatMap((entry) => entry.collectiveIds.map((id) => ({ id, entry }))),
    ({ id, entry }) => key(entry.articleId, entry.dimension, entry.scope, id), analysis.id + '.comparisons');
  for (const { id, articleId, collectiveIds, before, after, rule, editorialDirection, verification } of comparisons) {
    if (!change.affected.some((entry) => entry.articleId === articleId) || !collectiveIds.length ||
      collectiveIds.some((collective) => !change.collectiveIds.includes(collective))) {
      invalid(id, 'la comparación exige un artículo y colectivos de la ficha.');
    }
    ref.review(verification, id);
    chronology(verification.reviewedOn, reviewedOn, id);
    if (verification.status === 'verified') {
      requireVerified(analysis.verification, id);
      if (!before || !after) invalid(id, 'la comparación verificada requiere observaciones anteriores y posteriores.');
      if ((rule === 'editorial') !== (editorialDirection !== null)) invalid(id, 'dirección editorial incoherente con la regla.');
      if (rule === 'editorial' && (before.value.kind !== 'description' || after.value.kind !== 'description')) {
        invalid(id, 'la valoración cualitativa requiere dos descripciones jurídicas.');
      }
    } else if (mode === 'publication' && (before || after || editorialDirection !== null)) {
      invalid(id, 'una comparación sin verificar solo puede exponer el motivo y su ámbito.');
    }
    for (const [observation, baseline] of [[before, change.before], [after, change.after]] as const) {
      if (!observation) continue;
      const legalSource = ref.proofs(observation.evidenceIds, id, verification.reviewedOn)
        .some(({ id: sourceId, kind }) => (kind === 'official-publication' || kind === 'consolidated') &&
          baseline?.evidenceIds.includes(sourceId));
      if (!legalSource) invalid(id, 'cada observación exige respaldo del texto jurídico del lado correspondiente.');
    }
  }
}

function validateChanges(dataset: Dataset, tables: ReturnType<typeof validateTables>, ref: References, mode: ValidationMode) {
  const { manifest, shards } = dataset;
  const changes = indexById(shards.flatMap((shard) => shard.changes), 'cambios');
  const analyses = indexById(shards.flatMap((shard) => shard.analyses), 'análisis');
  distinct([...changes.values()], ({ lawId, changeKey }) => key(lawId, changeKey), 'cambios');
  distinct([...analyses.values()], ({ changeId }) => changeId, 'análisis por cambio');
  const impacts = shards.flatMap((shard) => shard.analyses.flatMap((analysis) => analysis.impacts));
  indexById(impacts, 'impactos');
  indexById([...changes.values()].flatMap(({ actions }) => actions ?? []), 'actos documentados');
  indexById([...analyses.values()].flatMap(({ comparisons }) => comparisons ?? []), 'comparaciones jurídicas');

  for (const shard of shards) {
    const shardChangeIds = new Set(shard.changes.map(({ id }) => id));
    for (const change of shard.changes) {
      const { id, verification } = change;
      const verified = verification.status === 'verified';
      if (mode === 'publication' && !verified) invalid(id, 'un cambio sin verificar no puede entrar en el corte público.');
      ref.review(verification, id);
      if (change.year !== shard.year) invalid(id, 'el cambio pertenece a otro año.');
      const norm = mustFind(tables.laws, change.lawId, id);
      mustFind(tables.categories, change.categoryId, id);
      for (const collectiveId of change.collectiveIds) mustFind(tables.collectives, collectiveId, id);
      const dates = changeDates(change, norm);
      validateDates(dates, verification.reviewedOn, ref, id);
      validateActions(change, dates, manifest.reviewedOn, ref);
      if (manifest.reviewedOn < verification.reviewedOn) invalid(id, 'revisión posterior al corte.');
      if (verified) {
        requireVerified(norm.verification, id);
        verifiedDates(dates, id);
        if ((dates.repeal.state !== 'known' && dates.repeal.state !== 'not-applicable') || !dates.repeal.evidenceIds.length) {
          invalid(id, 'la derogación requiere fecha verificada o no aplicación documentada.');
        }
        if (!change.affected.length || !change.summary || !change.before || !change.after || !change.collectiveIds.length) {
          invalid(id, 'faltan resumen, artículos, colectivos o comparación documentada.');
        }
        const events = [dates.publication, dates.entryIntoForce, dates.repeal].map(known);
        const first = events.find((date) => date && date >= manifest.scopeStart && date <= verification.reviewedOn);
        if (!first || Number(first.slice(0, 4)) !== change.year) invalid(id, 'el año no coincide con su hito dentro del ámbito.');
      }
      for (const statement of [change.summary, change.before, change.after]) {
        if (statement) ref.proofs(statement.evidenceIds, id, verification.reviewedOn);
      }
      const published = known(dates.publication);
      for (const voteId of change.voteIds) {
        const vote = mustFind(tables.votes, voteId, id);
        if (verified) requireVerified(vote.verification, id);
        if (vote.stage === 'ratification') {
          if (vote.chamber !== 'congress' || !/^real decreto[- ]ley$/i.test(norm.rank)) {
            invalid(id, 'la convalidación corresponde al Congreso y a un real decreto-ley.');
          }
          chronology(published, vote.heldOn, id + '.voteIds');
        } else chronology(vote.heldOn, published, id + '.voteIds');
      }
      distinct(change.affected, (item) => key(item.articleId, item.beforeVersionId ?? '', item.afterVersionId ?? ''), id + '.affected');
      for (const entry of change.affected) {
        const article = mustFind(tables.articles, entry.articleId, id);
        const before = entry.beforeVersionId && mustFind(tables.versions, entry.beforeVersionId, id);
        const after = entry.afterVersionId && mustFind(tables.versions, entry.afterVersionId, id);
        if ([before, after].some((version) => version && version.articleId !== article.id)) {
          invalid(id, 'la versión no pertenece al artículo afectado.');
        }
        if (before && after && (before.id === after.id || before.scopeKey !== after.scopeKey)) {
          invalid(id, 'la comparación requiere versiones distintas del mismo ámbito.');
        }
        if (before && after) chronology(known(before.effectiveFrom), known(after.effectiveFrom), id + '.affected', true);
        if (verified) {
          requireVerified(article.verification, id);
          if (before) requireVerified(before.verification, id);
          if (after) requireVerified(after.verification, id);
          if ((after && after.sourceLawId !== norm.id) || (!after && (!before || dates.repeal.state !== 'known'))) {
            invalid(id, 'la comparación exige una versión ligada a la norma o una derogación documentada.');
          }
        }
      }
    }

    for (const analysis of shard.analyses) {
      const { id, verification } = analysis;
      if (!shardChangeIds.has(analysis.changeId)) invalid(id, 'el análisis debe estar en el año de su cambio.');
      const change = mustFind(changes, analysis.changeId, id);
      ref.review(verification, id);
      chronology(analysis.assessedOn, verification.reviewedOn, id);
      if (verification.status === 'verified') {
        requireVerified(change.verification, id);
        if (!analysis.reasoning || !analysis.conclusion) invalid(id, 'el análisis verificado necesita conclusión y razonamiento.');
      } else if (mode === 'publication' && (analysis.conclusion || analysis.reasoning)) {
        invalid(id, 'el análisis sin verificar solo puede exponer el motivo y su estado.');
      }
      if (analysis.conclusion) ref.proofs(analysis.conclusion.evidenceIds, id, verification.reviewedOn);
      validateComparisons(analysis, change, manifest.reviewedOn, ref, mode);
      for (const impact of analysis.impacts) {
        ref.review(impact.verification, impact.id);
        for (const collectiveId of impact.collectiveIds) {
          if (!change.collectiveIds.includes(collectiveId)) invalid(impact.id, 'colectivo fuera del cambio.');
        }
        if (!impact.collectiveIds.length) invalid(impact.id, 'el impacto exige al menos un colectivo.');
        if (impact.verification.status === 'verified') {
          requireVerified(verification, impact.id);
          if (impact.direction === 'undetermined' || !impact.statement) invalid(impact.id, 'falta una dirección y una afirmación acreditada.');
        } else if (mode === 'publication' && (impact.statement || impact.direction !== 'undetermined')) {
          invalid(impact.id, 'un impacto sin verificar solo puede exponer el motivo y el colectivo.');
        }
        if (impact.statement) ref.proofs(impact.statement.evidenceIds, impact.id, impact.verification.reviewedOn);
      }
    }
  }
  return changes;
}

function validateHistory(
  dataset: Dataset, changes: ReadonlyMap<string, RightsChange>, tables: ReturnType<typeof validateTables>,
  ref: References, mode: ValidationMode,
) {
  const { manifest, history } = dataset;
  indexById(history.updates, 'actualizaciones');
  indexById(history.corrections, 'correcciones');
  indexById(history.coverage, 'cobertura');
  const update = history.updates[0];
  if (history.updates.length !== 1 || !update || update.dataVersion !== manifest.dataVersion ||
    update.previousDataVersion !== manifest.previousDataVersion) invalid('historial', 'falta la actualización propia del corte.');
  ref.review(update.verification, update.id);
  chronology(update.recordedOn, update.verification.reviewedOn, update.id);
  if (mode === 'publication') requireVerified(update.verification, update.id);
  for (const id of update.changeIds) mustFind(changes, id, update.id);
  distinct(history.corrections, ({ previousChangeId }) => previousChangeId, 'correcciones');
  for (const correction of history.corrections) {
    const { id, operation, successorIds, previousChangeId, verification } = correction;
    if (correction.updateId !== update.id || !manifest.previousDataVersion) invalid(id, 'corrección sin actualización o corte anterior.');
    ref.review(verification, id);
    chronology(correction.recordedOn, verification.reviewedOn, id);
    if (mode === 'publication') requireVerified(verification, id);
    for (const successor of successorIds) {
      mustFind(changes, successor, id);
      if (!update.changeIds.includes(successor)) invalid(id, 'el sucesor no consta en la actualización.');
    }
    if ((operation === 'amend' && (successorIds.length !== 1 || successorIds[0] !== previousChangeId)) ||
      (operation === 'merge' && successorIds.length !== 1) ||
      (operation === 'split' && successorIds.length < 2) ||
      (operation === 'withdraw' && successorIds.length !== 0) ||
      (operation !== 'amend' && (successorIds.includes(previousChangeId) || changes.has(previousChangeId)))) {
      invalid(id, 'la corrección contradice la operación y la identidad de sus sucesores.');
    }
  }
  const categories = new Set(dataset.tables.categories.map(({ id }) => id));
  distinct(history.coverage, ({ institution, categoryId, periodStart, periodEnd }) =>
    key(institution, categoryId ?? '', periodStart, periodEnd), 'cobertura');
  for (const indicator of history.coverage) {
    const { id, periodStart, periodEnd, includedChangeIds, expectedCount, categoryId, verification } = indicator;
    ref.review(verification, id);
    if (indicator.updateId !== update.id || (categoryId && !categories.has(categoryId))) invalid(id, 'cobertura sin actualización o categoría válida.');
    if (periodStart < manifest.scopeStart || periodEnd > manifest.reviewedOn) invalid(id, 'periodo de cobertura fuera del corte.');
    chronology(periodStart, periodEnd, id);
    if (expectedCount !== null && includedChangeIds.length > expectedCount) invalid(id, 'los incluidos superan el denominador.');
    if ((indicator.status === 'unreviewed' || indicator.status === 'failed') && includedChangeIds.length) {
      invalid(id, 'un periodo sin revisar no puede contabilizar registros.');
    }
    if (indicator.status === 'reviewed') requireVerified(verification, id);
    if (verification.status === 'verified' && !ref.proofs(verification.evidenceIds, id, verification.reviewedOn)
      .some(({ institution }) => institution === indicator.institution)) {
      invalid(id, 'la cobertura verificada necesita evidencias de la institución medida.');
    }
    for (const changeId of includedChangeIds) {
      const change = mustFind(changes, changeId, id);
      const norm = mustFind(tables.laws, change.lawId, id);
      const dates = changeDates(change, norm);
      const evidenceDates = indicator.institution === 'congress' || indicator.institution === 'senate'
        ? change.voteIds.map((voteId) => mustFind(tables.votes, voteId, id))
          .filter(({ chamber }) => chamber === indicator.institution).map(({ heldOn }) => heldOn)
        : [dates.publication, dates.entryIntoForce, dates.repeal].map(known);
      if ((categoryId && change.categoryId !== categoryId) ||
          !evidenceDates.some((date) => date && date >= periodStart && date <= periodEnd)) {
        invalid(id, 'un cambio contado queda fuera de su indicador.');
      }
    }
  }
}

export function parseDataset(
  manifest: DatasetManifest, tablesValue: unknown, shardsValues: readonly unknown[], historyValue: unknown,
  mode: ValidationMode = 'publication',
): Dataset {
  const tables = tablesSchema(tablesValue, 'entidades');
  const history = historySchema(historyValue, 'historial');
  const shards = shardsValues.map((value, index) => shardSchema(value, 'cambios[' + index + ']'));
  if ([tables, history, ...shards].some((part) => part.dataVersion !== manifest.dataVersion) ||
    shards.length !== manifest.changeYears.length || shards.some(({ year }, index) => year !== manifest.changeYears[index])) {
    invalid('corte', 'las piezas no corresponden a su versión y sus años.');
  }
  const dataset = { manifest, tables, history, shards };
  const sources = indexById(tables.evidence, 'evidencias');
  for (const source of sources.values()) chronology(source.consultedOn, manifest.reviewedOn, source.id);

  function proofs(ids: readonly string[], path: string, reviewedOn: string) {
    const found = ids.map((id) => mustFind(sources, id, path));
    for (const source of found) chronology(source.consultedOn, reviewedOn, path + '.evidenceIds');
    return found;
  }
  const ref: References = {
    proofs,
    review: (item, path) => {
      chronology(item.reviewedOn, manifest.reviewedOn, path + '.reviewedOn');
      return proofs(item.evidenceIds, path, item.reviewedOn);
    },
    fact: (item, path, reviewedOn) => proofs(item.evidenceIds, path, reviewedOn),
  };
  const indexes = validateTables(dataset, ref, sources);
  const changes = validateChanges(dataset, indexes, ref, mode);
  validateHistory(dataset, changes, indexes, ref, mode);
  return dataset;
}

export async function readDataset(manifest: DatasetManifest, read: ReadJson): Promise<Dataset> {
  const version = manifest.dataVersion;
  const [tables, shards, history] = await Promise.all([
    read(tablesPath(version)),
    Promise.all(manifest.changeYears.map((year) => read(shardPath(version, year)))),
    read(historyPath(version)),
  ]);
  return parseDataset(manifest, tables, shards, history);
}

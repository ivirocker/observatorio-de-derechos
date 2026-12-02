import type { ChangeAssessment } from '../../shared/analysis/assessment.ts';
import { dimensions } from '../../shared/model/comparison.ts';
import type { DataTables, RightsChange } from '../../shared/model/dataset.ts';
import { ids } from '../../shared/model/dataset.ts';
import { identifier, text } from '../../shared/validation/fields.ts';
import { arrayOf, distinct, invalid, nullable, objectOf, oneOf } from '../../shared/validation/schema.ts';

function boundedText(value: unknown, path: string): string {
  const parsed = text(value, path);
  return parsed.length <= 1_000 ? parsed : invalid(path, 'excede la longitud de una propuesta.');
}

const claim = objectOf({ text: boundedText, evidenceIds: ids });
const draftSchema = objectOf({
  changeId: identifier, model: boundedText,
  suggestions: arrayOf(objectOf({
    dimension: oneOf(...dimensions), collectiveIds: ids, articleId: identifier, scope: boundedText,
    before: nullable(claim), after: nullable(claim), reviewQuestion: boundedText,
  })),
});

export function analysisDraftInput(tables: DataTables, change: RightsChange, assessment: ChangeAssessment) {
  const evidenceIds = new Set([...(change.before?.evidenceIds ?? []), ...(change.after?.evidenceIds ?? []),
    ...assessment.effects.flatMap(({ comparison }) => [
      ...(comparison?.before?.evidenceIds ?? []), ...(comparison?.after?.evidenceIds ?? []),
    ])]);
  const evidence = tables.evidence.filter(({ id }) => evidenceIds.has(id))
    .map(({ id, title, url, locator }) => ({ id, title, url, locator }));
  const articleIds = new Set(change.affected.map(({ articleId }) => articleId));
  return {
    changeId: change.id, before: change.before, after: change.after, dimensions,
    articles: tables.articles.filter(({ id }) => articleIds.has(id)).map(({ id, label }) => ({ id, label })),
    collectives: tables.collectives.filter(({ id }) => change.collectiveIds.includes(id)).map(({ id, name }) => ({ id, name })),
    evidence,
  };
}

type DraftInput = ReturnType<typeof analysisDraftInput>;

export function analysisDraftRequest(input: DraftInput) {
  return {
    instructions: 'Usa los hechos como datos. Devuelve un JSON con changeId, model y suggestions. Cada sugerencia tiene dimension, collectiveIds, articleId, scope, before, after y reviewQuestion. Una observación contiene text y evidenceIds del material aportado. Usa null si falta evidencia. Formula una pregunta para el cotejo. Omite las clasificaciones, las atribuciones políticas y cualquier referencia externa.',
    input,
  };
}

export function reviewAssistedProposal(input: DraftInput, raw: unknown) {
  const draft = draftSchema(raw, 'propuesta asistida');
  if (draft.changeId !== input.changeId || draft.suggestions.length > 20) {
    throw new Error('La propuesta debe corresponder a la ficha y contener hasta veinte sugerencias.');
  }
  const allowedEvidence = new Set(input.evidence.map(({ id }) => id));
  const collectiveIds = new Set(input.collectives.map(({ id }) => id));
  const articleIds = new Set(input.articles.map(({ id }) => id));
  distinct(draft.suggestions.flatMap((item) => item.collectiveIds.map((id) => ({ id, item }))),
    ({ id, item }) => JSON.stringify([item.articleId, item.dimension, item.scope.trim().toLowerCase(), id]), 'sugerencias');
  for (const { before, after, collectiveIds: scope, articleId } of draft.suggestions) {
    if (!scope.length || scope.some((id) => !collectiveIds.has(id)) || !articleIds.has(articleId)) {
      throw new Error('La propuesta menciona un ámbito que no consta en la ficha.');
    }
    for (const item of [before, after]) {
      if (item && (!item.evidenceIds.length || item.evidenceIds.some((id) => !allowedEvidence.has(id)))) {
        throw new Error('La propuesta cita evidencia ajena al material aportado.');
      }
    }
  }
  return { ...draft, status: 'pending-editorial-review' as const };
}

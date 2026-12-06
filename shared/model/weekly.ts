import { count, date, text } from '../validation/fields.ts';
import { arrayOf, distinct, invalid, nullable, objectOf, oneOf, optional } from '../validation/schema.ts';
import { dimensions } from './comparison.ts';

const boeApi = 'https://www.boe.es/datosabiertos/api/';
export const congressVotesPage = 'https://www.congreso.es/es/web/guest/opendata/votaciones';
export const senateVotesPage = 'https://www.senado.es/web/relacionesciudadanos/datosabiertos/catalogodatos/votaciones/index.html';
export const firstWeeklyDay = '2026-11-26';
export const weeklyIndexPath = 'weekly/index.json';
export const weeklyStatusPath = 'weekly/status.json';
export const weeklyPath = (day: string) => 'weekly/' + date(day, 'fin del lote') + '.json';
export const weeklyRecheckPath = (day: string) => 'weekly/rechecks/' + date(day, 'fin del lote') + '.json';

function matching(pattern: RegExp) {
  return (value: unknown, path: string) => {
    const result = text(value, path);
    return pattern.test(result) ? result : invalid(path, 'formato inesperado.');
  };
}

function version(value: unknown, path: string): 1 {
  return value === 1 ? 1 : invalid(path, 'versión semanal desconocida.');
}

const boeId = matching(/^BOE-A-\d{4}-\d+$/);
const digest = matching(/^[0-9a-f]{64}$/);
function timestamp(value: unknown, path: string) {
  const parsed = text(value, path);
  const instant = new Date(parsed);
  if (!Number.isFinite(instant.getTime()) || instant.toISOString() !== parsed) invalid(path, 'instante UTC inválido.');
  return parsed;
}
const sourceMediaType = oneOf('application/json', 'text/html', 'application/xml', 'text/xml');
const source = objectOf({ url: text, sha256: digest, consultedAt: timestamp,
  mediaType: (value: unknown, path: string): string => sourceMediaType(value, path),
});
const reference = objectOf({ id: boeId, day: date, source });
const dayEntry = objectOf({
  day: date, outcome: oneOf('edition', 'no-edition'), source,
  documents: count, candidates: arrayOf(boeId),
});
const comparison = objectOf({
  id: boeId, day: date, previousLaw: boeId, previousVersion: boeId, block: matching(/^[\w.-]{1,60}$/), source,
  beforeSha256: digest, afterSha256: digest, original: source,
});
const congressVote = objectOf({
  day: date, source, present: count, for: count, against: count, abstentions: count,
});
const congressReview = objectOf({
  status: oneOf('checked', 'pending'), links: count, votes: arrayOf(congressVote),
});
const senateReview = objectOf({
  status: oneOf('checked', 'pending'), entries: count, sources: arrayOf(source),
});
const pendingBoe = objectOf({ id: boeId, reason: oneOf('original', 'versions') });

export const parseWeeklyIndex = objectOf({ schemaVersion: version, batches: arrayOf(date), status: optional(oneOf('status.json')) });
export type WeeklyIndex = ReturnType<typeof parseWeeklyIndex>;
const parse = objectOf({
  schemaVersion: version, from: date, to: date, days: arrayOf(dayEntry),
  sampled: arrayOf(reference), comparisons: arrayOf(comparison), congress: congressReview, senate: senateReview,
  capturedAt: optional(timestamp), pendingBoe: optional(arrayOf(pendingBoe)),
});
export type WeeklyBatch = Omit<ReturnType<typeof parse>, 'capturedAt' | 'pendingBoe'> & {
  capturedAt?: ReturnType<typeof timestamp>;
  pendingBoe?: ReturnType<typeof pendingBoe>[];
};

export const aiStatuses = ['pending-editorial-review', 'pending-material', 'pending-source', 'pending-configuration',
  'pending-quota', 'pending-provider', 'pending-validation', 'pending-lock'] as const;
export const parseWeeklyAiReview = objectOf({ dimensions: arrayOf(oneOf(...dimensions)),
  literalCitations: count, ambiguities: count });
const aiSelection = objectOf({ id: matching(/^semanal-[0-9a-f]{64}$/), publishedOn: date, modifyingId: boeId,
  baseId: boeId, block: matching(/^[\w.-]{1,60}$/), expectedBeforeSha256: digest, expectedAfterSha256: digest });
const parseStatus = objectOf({
  schemaVersion: version,
  recordedAt: timestamp,
  runId: nullable(matching(/^\d{1,20}$/)),
  rechecks: arrayOf(objectOf({ end: date, attemptedAt: timestamp, result: oneOf('partial', 'checked', 'failed'), snapshotAt: nullable(timestamp), consecutiveUnresolved: optional(count) })),
  ai: arrayOf(objectOf({ selection: aiSelection, status: oneOf(...aiStatuses), attemptedAt: timestamp, review: optional(parseWeeklyAiReview) })),
});
export type WeeklyStatus = ReturnType<typeof parseStatus>;

export function parseWeeklyStatus(value: unknown, batches: readonly string[]): WeeklyStatus {
  const status = parseStatus(value, 'estado semanal');
  distinct(status.rechecks, ({ end }) => end, 'reintentos semanales');
  distinct(status.ai, ({ selection }) => selection.id, 'análisis semanales');
  if (status.rechecks.some(({ end, attemptedAt, result, snapshotAt }) => !batches.includes(end) ||
      attemptedAt > status.recordedAt || attemptedAt.slice(0, 10) < end || (snapshotAt && snapshotAt > attemptedAt) ||
      (result !== 'failed' && snapshotAt !== attemptedAt)) ||
      status.ai.some(({ attemptedAt, selection, review, status: analysis }) => attemptedAt > status.recordedAt ||
        selection.publishedOn < firstWeeklyDay || selection.publishedOn > (batches.at(-1) ?? '') ||
        selection.block === '.' || selection.block === '..' || selection.expectedBeforeSha256 === selection.expectedAfterSha256 ||
        (review && (analysis !== 'pending-editorial-review' || review.literalCitations > 6 || review.ambiguities > 3 ||
          review.dimensions.length !== new Set(review.dimensions).size || review.dimensions.length > 4)))) {
    throw new Error('Estado operativo semanal incoherente.');
  }
  return status;
}

export function nextDay(day: string): string {
  const next = new Date(date(day, 'día de actualización') + 'T00:00:00Z');
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

export function boeDocumentUrl(id: string) {
  return 'https://www.boe.es/buscar/doc.php?id=' + boeId(id, 'referencia del BOE');
}

function assertSource(item: ReturnType<typeof source>, expected: string | RegExp) {
  const matches = typeof expected === 'string' ? item.url === expected : expected.test(item.url);
  if (!matches) {
    throw new Error('Procedencia semanal inesperada.');
  }
}

const congressJson = /^https:\/\/www\.congreso\.es\/webpublica\/opendata\/votaciones\/Leg\d+\/Sesion\d+\/(\d{8})\/Votacion\d+\/VOT_\d+\.json$/i;
const senateXml = /^https:\/\/www\.senado\.es\/web\/ficopendataservlet\?(?:(?:legis|tipoFich|tipoEx|numEx)=\d+&?){4}$/;

export function parseWeeklyBatch(value: unknown, expectedEnd: string, expectedStart?: string): WeeklyBatch {
  const batch = parse(value, 'actualización semanal');
  if (batch.from < firstWeeklyDay || batch.to !== expectedEnd || (expectedStart && batch.from !== expectedStart) ||
      !batch.days.length || batch.days.length > 14 || batch.days.at(-1)?.day !== batch.to) {
    throw new Error('Intervalo semanal inválido.');
  }
  let day = batch.from;
  for (const item of batch.days) {
    if (item.day !== day || item.candidates.length > item.documents ||
        (item.outcome === 'no-edition' && (item.documents !== 0 || item.candidates.length !== 0))) {
      throw new Error('Cobertura diaria semanal incoherente.');
    }
    assertSource(item.source, item.outcome === 'edition' ? boeApi + 'boe/sumario/' + day.replaceAll('-', '') :
      'https://www.boe.es/diario_boe/calendarios.php?a=' + day.slice(0, 4));
    day = nextDay(day);
  }
  const candidateDays = new Map<string, string>();
  const candidateIds = batch.days.flatMap(({ day, candidates }) => candidates.map((id) => ({ day, id })));
  distinct(candidateIds, ({ id }) => id, 'candidatos del lote BOE');
  for (const { id, day } of candidateIds) candidateDays.set(id, day);
  const pending = batch.pendingBoe ?? [];
  distinct(pending, ({ id }) => id, 'fuentes BOE pendientes');
  if (pending.length > 6 || pending.some(({ id, reason }) => !candidateDays.has(id) ||
      (reason === 'versions' && !batch.sampled.some((entry) => entry.id === id)))) {
    throw new Error('Consulta pendiente fuera de la muestra del BOE.');
  }
  distinct(batch.sampled, ({ id }) => id, 'muestra BOE');
  distinct(batch.comparisons, ({ id, previousLaw, block }) => [id, previousLaw, block].join('/'), 'comparaciones BOE');
  if (batch.sampled.length > 6 || batch.comparisons.length > 8) throw new Error('La muestra normativa excede el límite.');
  const original = new Map<string, ReturnType<typeof source>>();
  for (const item of batch.sampled) {
    if (candidateDays.get(item.id) !== item.day) throw new Error('Disposición fuera de la selección de su edición.');
    const match = /^https:\/\/www\.boe\.es\/diario_boe\/xml\.php\?id=(BOE-A-\d{4}-\d+)$/.exec(item.source.url);
    if (match?.[1] !== item.id) throw new Error('Original del BOE incoherente.');
    assertSource(item.source, item.source.url);
    original.set(item.id, item.source);
  }
  for (const item of batch.comparisons) {
    const corresponding = batch.sampled.find(({ id }) => id === item.id);
    if (corresponding?.day !== item.day || original.get(item.id)?.sha256 !== item.original.sha256 ||
        corresponding.source.url !== item.original.url ||
        item.beforeSha256 === item.afterSha256 ||
        item.block === '.' || item.block === '..') throw new Error('Comparación del BOE incoherente.');
    const consolidated = boeApi + 'legislacion-consolidada/id/' + item.previousLaw + '/texto';
    const blockSource = consolidated + '/bloque/' + item.block;
    assertSource(item.source, item.source.url === blockSource ? blockSource : consolidated);
    assertSource(item.original, corresponding.source.url);
  }
  const { congress, senate } = batch;
  if (congress.votes.length > Math.min(6, congress.links) || senate.sources.length > Math.min(5, senate.entries)) {
    throw new Error('La muestra parlamentaria excede el límite.');
  }
  if ((congress.status === 'checked' && !congress.links) || (senate.status === 'checked' && !senate.entries)) {
    throw new Error('Un catálogo sin registros queda pendiente.');
  }
  distinct(congress.votes, (item) => item.source.url, 'votaciones del Congreso');
  for (const vote of congress.votes) {
    assertSource(vote.source, congressJson);
    if (vote.day < batch.from || vote.day > batch.to || congressJson.exec(vote.source.url)?.[1] !== vote.day.replaceAll('-', '') ||
        vote.for + vote.against + vote.abstentions > vote.present) {
      throw new Error('Fecha o resultados de votación incoherentes.');
    }
  }
  distinct(senate.sources, (item) => item.url, 'fuentes del Senado');
  for (const item of senate.sources) assertSource(item, senateXml);
  return batch;
}

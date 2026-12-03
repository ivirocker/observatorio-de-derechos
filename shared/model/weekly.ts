import { count, date, text } from '../validation/fields.ts';
import { arrayOf, distinct, invalid, objectOf, oneOf } from '../validation/schema.ts';

const boeApi = 'https://www.boe.es/datosabiertos/api/';
export const congressVotesPage = 'https://www.congreso.es/es/web/guest/opendata/votaciones';
export const senateVotesPage = 'https://www.senado.es/web/relacionesciudadanos/datosabiertos/catalogodatos/votaciones/index.html';
export const firstWeeklyDay = '2026-11-26';
export const weeklyIndexPath = 'weekly/index.json';
export const weeklyPath = (day: string) => 'weekly/' + date(day, 'fin del lote') + '.json';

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
const timestamp = matching(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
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

export const parseWeeklyIndex = objectOf({ schemaVersion: version, batches: arrayOf(date) });
export type WeeklyIndex = ReturnType<typeof parseWeeklyIndex>;
const parse = objectOf({
  schemaVersion: version, from: date, to: date, days: arrayOf(dayEntry),
  sampled: arrayOf(reference), comparisons: arrayOf(comparison), congress: congressReview, senate: senateReview,
});
export type WeeklyBatch = ReturnType<typeof parse>;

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
  const instant = new Date(item.consultedAt);
  if (!matches || !Number.isFinite(instant.getTime()) || instant.toISOString() !== item.consultedAt) {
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

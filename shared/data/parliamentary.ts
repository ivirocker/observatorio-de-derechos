import { parseParliamentaryInventory } from '../model/parliamentary-inventory.ts';
import { dataVersion, SCOPE_START } from '../model/dataset.ts';
import { count, date, text } from '../validation/fields.ts';
import { arrayOf, invalid, nullable, objectOf, oneOf, optional } from '../validation/schema.ts';
import type { Infer } from '../validation/schema.ts';

export const parliamentaryIndexPath = 'parliamentary/index.json';
export const parliamentaryCoveragePath = 'parliamentary-coverage.json';
export const parliamentaryPath = (version: string) => 'parliamentary/' + version + '.json';

const indexSchema = objectOf({ schemaVersion: oneOf(1), dataVersion, sha256: text });
export function parseParliamentaryIndex(value: unknown) {
  const index = indexSchema(value, 'manifiesto parlamentario');
  if (!/^[a-f0-9]{64}$/.test(index.sha256)) invalid('manifiesto parlamentario', 'huella inválida.');
  return index;
}

export async function readParliamentaryCut(read: (path: string) => Promise<string>) {
  const index = parseParliamentaryIndex(JSON.parse(await read(parliamentaryIndexPath)));
  const content: unknown = JSON.parse(await read(parliamentaryPath(index.dataVersion)));
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(content))));
  const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
  if (hash !== index.sha256) invalid('corte parlamentario', 'la huella no coincide.');
  const result = parseParliamentaryInventory(content);
  if (result.dataVersion !== index.dataVersion) invalid('corte parlamentario', 'la versión no coincide.');
  return result;
}

const acquisitionTally = {attempted:count,success:count,errors:count,pending:count,
  queue:optional(objectOf({withError:count,deferred:count,notAttempted:count}))};
const coverageSchema = objectOf({
  schemaVersion: oneOf(1), scopeStart: oneOf(SCOPE_START), lastAttempt: date,
  status: oneOf('partial'), congressInitiativesLocated: count, lastSuccess: nullable(date), sessionsLocated: count, sessionsProcessed: count,
  dossiersLocated: count, dossiersProcessed: count, pending: count,
  dailySearch: optional(objectOf({day:date,currentYear:text,lanes:arrayOf(objectOf({lane:oneOf('current','historical','shared'),...acquisitionTally})),recent:optional(objectOf(acquisitionTally))})),
  breakdown: arrayOf(objectOf({
    chamber: oneOf('congress', 'senate'), year: nullable(text), located: count, processed: count, errors: count,
  })),
});
export type ParliamentaryCoverage = Infer<typeof coverageSchema>;

const boeCoverage = objectOf({
  schemaVersion: oneOf(1), lastAttempt: date, latestResolved: optional(date),
  years: arrayOf(objectOf({ year: text, acquired: count, noEdition: count,
    candidates: count, metadata: count, analyses: count, errors: count, acquisitionErrors: optional(count) })),
});
export const boeReviewCoveragePath = 'boe-review-coverage.json';
export type BoeReviewCoverage = Infer<typeof boeCoverage>;
export function parseBoeReviewCoverage(value: unknown): BoeReviewCoverage {
  const result = boeCoverage(value, 'cobertura del cribado BOE');
  if (result.latestResolved && (result.latestResolved < SCOPE_START || result.latestResolved > result.lastAttempt)) {
    invalid('cobertura del cribado BOE', 'fecha de adquisición incompatible.');
  }
  const years = new Set<string>();
  for (const row of result.years) {
    if (!/^\d{4}$/.test(row.year) || years.has(row.year) || row.acquired + row.noEdition + (row.acquisitionErrors ?? 0) > 366 ||
        row.candidates < row.metadata || row.metadata < row.analyses || row.errors > row.candidates) {
      invalid('cobertura del cribado BOE', 'recuentos o años incompatibles.');
    }
    years.add(row.year);
  }
  return result;
}

export function parseParliamentaryCoverage(value: unknown) {
  const result = coverageSchema(value, 'cobertura parlamentaria');
  const daily=result.dailySearch;
  if(daily&&(daily.day!==result.lastAttempt||daily.currentYear!==daily.day.slice(0,4)||daily.lanes.length!==3||new Set(daily.lanes.map(row=>row.lane)).size!==3||[...daily.lanes,...(daily.recent?[daily.recent]:[])].some(row=>row.success+row.errors>row.attempted||
    Boolean(row.queue&&(row.queue.deferred>row.queue.withError||row.queue.withError+row.queue.notAttempted>row.pending)))))invalid('cobertura parlamentaria','distribución diaria incoherente.');
  if ((result.lastSuccess && result.lastSuccess > result.lastAttempt) ||
      result.sessionsProcessed > result.sessionsLocated || result.dossiersProcessed > result.dossiersLocated ||
      result.breakdown.some(({ located, processed }) => processed > located)) {
    invalid('cobertura parlamentaria', 'un recuento supera su inventario.');
  }
  return result;
}

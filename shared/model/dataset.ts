import { count, date, identifier, text } from '../validation/fields.ts';
import { arrayOf, distinct, invalid, nullable, objectOf, oneOf, optional, tagged } from '../validation/schema.ts';
import type { Infer, Schema } from '../validation/schema.ts';
import { comparisonValue, dimensions } from './comparison.ts';

export const SCOPE_START = '2020-01-01';

export function dataVersion(value: unknown, path: string): string {
  const version = text(value, path);
  const match = /^(\d{4}-\d{2}-\d{2})\.([1-9]\d{0,8})$/.exec(version);
  if (!match) return invalid(path, 'se espera una versión AAAA-MM-DD.N.');
  date(match[1], path);
  return version;
}

export function compareVersions(left: string, right: string): number {
  const dates = left.slice(0, 10).localeCompare(right.slice(0, 10));
  return dates || Number(left.slice(11)) - Number(right.slice(11));
}

export function archiveManifestPath(version: string): string {
  return 'releases/' + version + '/manifest.json';
}
export function tablesPath(version: string): string {
  return 'releases/' + version + '/entities.json';
}
export function historyPath(version: string): string {
  return 'releases/' + version + '/history.json';
}
export function shardPath(version: string, year: number): string {
  return 'releases/' + version + '/changes/' + year + '.json';
}

function year(value: unknown, path: string): number {
  const parsed = count(value, path);
  if (parsed < 2020 || parsed > 9999) return invalid(path, 'año fuera del ámbito del catálogo.');
  return parsed;
}

export const ids: Schema<string[]> = (value, path) => {
  const values = arrayOf(identifier)(value, path);
  distinct(values, (id) => id, path);
  return values;
};

function evidenceRequired(value: unknown, path: string): string[] {
  const references = ids(value, path);
  return references.length ? references : invalid(path, 'falta evidencia identificable.');
}

const certainDate = objectOf({ state: oneOf('known'), date, evidenceIds: evidenceRequired });
const unresolvedDate = {
  reason: text,
  evidenceIds: ids,
};
const dateFact = tagged('state', {
  known: certainDate,
  pending: objectOf({ state: oneOf('pending'), ...unresolvedDate }),
  ambiguous: objectOf({ state: oneOf('ambiguous'), ...unresolvedDate }),
  'not-applicable': objectOf({ state: oneOf('not-applicable'), ...unresolvedDate }),
});

const unresolvedReview = { reviewedOn: date, reason: text, evidenceIds: ids };
const verification = tagged('status', {
  verified: objectOf({ status: oneOf('verified'), reviewedOn: date, evidenceIds: evidenceRequired }),
  pending: objectOf({ status: oneOf('pending'), ...unresolvedReview }),
  ambiguous: objectOf({ status: oneOf('ambiguous'), ...unresolvedReview }),
  'not-applicable': objectOf({ status: oneOf('not-applicable'), ...unresolvedReview }),
});

const origin = { id: identifier, verification };
const milestones = objectOf({
  approval: dateFact, publication: dateFact, entryIntoForce: dateFact, repeal: dateFact,
});
const chamber = oneOf('congress', 'senate');

export const institutions = ['boe', 'congress', 'senate', 'eu', 'regional'] as const;
const institution = oneOf(...institutions);
const officialHosts: Record<Infer<typeof institution>, readonly string[]> = {
  boe: ['boe.es', 'www.boe.es'],
  congress: ['congreso.es', 'www.congreso.es', 'constitucion.congreso.es'],
  senate: ['senado.es', 'www.senado.es'],
  eu: ['eur-lex.europa.eu'],
  regional: ['www.euskadi.eus', 'www.irekia.euskadi.eus'],
};

const evidenceFields = objectOf({
  id: identifier, institution, kind: oneOf('official-publication', 'consolidated', 'parliamentary-record', 'official-register'),
  documentRef: text, title: text, url: text, locator: text, documentDate: nullable(date), consultedOn: date,
});
export const evidenceSchema: typeof evidenceFields = (value, path) => {
  const record = evidenceFields(value, path);
  let parsed: URL;
  try {
    parsed = new URL(record.url);
  } catch {
    return invalid(path + '.url', 'URL oficial inválida.');
  }
  if (
    parsed.protocol !== 'https:' || !officialHosts[record.institution].includes(parsed.hostname) ||
    parsed.username || parsed.password || parsed.port
  ) return invalid(path + '.url', 'la URL no corresponde a la institución oficial indicada.');
  if (record.documentDate && record.documentDate > record.consultedOn) {
    return invalid(path, 'la consulta precede al documento.');
  }
  return { ...record, url: parsed.href };
};

export const lawSchema = objectOf({
  ...origin, jurisdiction: identifier, officialRef: text, title: text, rank: text,
  authority: text, status: oneOf('in-force', 'partly-in-force', 'repealed', 'not-yet-effective', 'unknown'),
  milestones, publicationEvidenceId: nullable(identifier),
});
export const articleSchema = objectOf({
  ...origin, lawId: identifier, locator: identifier, label: text,
});
export const legislativeVersionSchema = objectOf({
  ...origin, articleId: identifier, sourceLawId: identifier, scopeKey: identifier,
  previousVersionId: nullable(identifier), published: dateFact, effectiveFrom: dateFact,
  effectiveUntil: dateFact, summary: text,
});

const tallies = objectOf({
  cast: nullable(count), for: nullable(count), against: nullable(count), abstentions: nullable(count),
  other: nullable(count),
});
const voteBreakdown = objectOf({ groupId: identifier, tallies, evidenceIds: evidenceRequired });
export const voteSchema = objectOf({
  ...origin, chamber, legislature: identifier, sessionKey: identifier, itemKey: identifier,
  heldOn: date, stage: oneOf('final', 'partial', 'procedural', 'ratification', 'veto-override'),
  outcome: oneOf('approved', 'rejected', 'other', 'unknown'),
  subject: text, tallies, breakdowns: arrayOf(voteBreakdown),
});

export const partySchema = objectOf({
  ...origin, registerKey: identifier, name: text, abbreviation: nullable(text),
});
const affiliation = objectOf({
  partyId: identifier, from: date, until: nullable(date), evidenceIds: evidenceRequired,
});
export const groupSchema = objectOf({
  ...origin, chamber, legislature: identifier, groupKey: identifier, name: text,
  affiliations: arrayOf(affiliation),
});

export const collectiveSchema = objectOf({ id: identifier, name: text, definition: text, definedIn: text });
export const categorySchema = objectOf({
  id: identifier, name: text, definition: text, definedIn: text, parentId: nullable(identifier),
});

const statement = objectOf({ text, evidenceIds: evidenceRequired });
const comparison = objectOf({ articleId: identifier, beforeVersionId: nullable(identifier), afterVersionId: nullable(identifier) });
const institutionalAction = objectOf({
  ...origin, role: oneOf('initiative', 'implementation'), actor: text, eventOn: date, statement,
});
export const rightsChangeSchema = objectOf({
  ...origin, changeKey: identifier, lawId: identifier, year, title: text,
  summary: nullable(statement), categoryId: identifier, collectiveIds: ids,
  milestones: nullable(milestones), affected: arrayOf(comparison), voteIds: ids,
  before: nullable(statement), after: nullable(statement), actions: optional(arrayOf(institutionalAction)),
});

const impact = objectOf({
  ...origin, collectiveIds: ids, direction: oneOf('expansion', 'restriction', 'unchanged', 'undetermined'),
  statement: nullable(statement),
});
const observation = objectOf({ value: comparisonValue, evidenceIds: evidenceRequired });
const structuredComparison = objectOf({
  ...origin, articleId: identifier, collectiveIds: ids, dimension: oneOf(...dimensions), scope: text, justification: text,
  before: nullable(observation), after: nullable(observation),
  rule: oneOf('higher-benefits', 'lower-benefits', 'presence-benefits', 'absence-benefits', 'editorial'),
  editorialDirection: nullable(oneOf('expansion', 'restriction', 'unchanged')),
});
export const legalAnalysisSchema = objectOf({
  ...origin, changeId: identifier, assessedOn: date, conclusion: nullable(statement),
  reasoning: nullable(text), impacts: arrayOf(impact), comparisons: optional(arrayOf(structuredComparison)),
});

export const updateSchema = objectOf({
  ...origin, dataVersion, previousDataVersion: nullable(dataVersion), recordedOn: date,
  summary: text, changeIds: ids,
});
export const correctionSchema = objectOf({
  ...origin, updateId: identifier, recordedOn: date,
  operation: oneOf('amend', 'merge', 'split', 'withdraw'), reason: text,
  previousChangeId: identifier, successorIds: ids,
});
export const coverageSchema = objectOf({
  ...origin, updateId: identifier, institution, categoryId: nullable(identifier),
  periodStart: date, periodEnd: date, status: oneOf('reviewed', 'partial', 'unreviewed', 'failed'),
  includedChangeIds: ids, expectedCount: nullable(count), note: text,
});

const versionHeader = { schemaVersion: oneOf(2), dataVersion };
export const datasetManifestSchema = objectOf({
  ...versionHeader, previousDataVersion: nullable(dataVersion), scopeStart: oneOf(SCOPE_START),
  reviewedOn: date, coverage: oneOf('pilot', 'expanding', 'historical-review'), changeYears: arrayOf(year),
});
export const tablesSchema = objectOf({
  ...versionHeader, evidence: arrayOf(evidenceSchema), laws: arrayOf(lawSchema), articles: arrayOf(articleSchema),
  versions: arrayOf(legislativeVersionSchema), votes: arrayOf(voteSchema), parties: arrayOf(partySchema),
  groups: arrayOf(groupSchema), collectives: arrayOf(collectiveSchema), categories: arrayOf(categorySchema),
});
export const shardSchema = objectOf({
  ...versionHeader, year, changes: arrayOf(rightsChangeSchema), analyses: arrayOf(legalAnalysisSchema),
});
export const historySchema = objectOf({
  ...versionHeader, updates: arrayOf(updateSchema), corrections: arrayOf(correctionSchema), coverage: arrayOf(coverageSchema),
});

export type DatasetManifest = Infer<typeof datasetManifestSchema>;
export type DataTables = Infer<typeof tablesSchema>;
export type ChangeShard = Infer<typeof shardSchema>;
export type DataHistory = Infer<typeof historySchema>;
export type LegalDate = Infer<typeof dateFact>;
export type Verification = Infer<typeof verification>;
export type OfficialEvidence = Infer<typeof evidenceSchema>;
export type LegalNorm = Infer<typeof lawSchema>;
export type ParliamentaryVote = Infer<typeof voteSchema>;
export type RightsChange = Infer<typeof rightsChangeSchema>;
export type LegalAnalysis = Infer<typeof legalAnalysisSchema>;
export type StructuredComparison = Infer<typeof structuredComparison>;

export interface Dataset {
  manifest: DatasetManifest;
  tables: DataTables;
  shards: ChangeShard[];
  history: DataHistory;
}

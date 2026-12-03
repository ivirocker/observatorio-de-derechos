import { createHash } from 'node:crypto';
import { selectBoeVersions } from '../legislation/boe-versions.ts';
import type { createBoeConnector } from '../sources/boe.ts';
import { date, identifier, list, text } from '../../shared/validation/fields.ts';
import { ids } from '../../shared/model/dataset.ts';
import type { Dataset } from '../../shared/model/dataset.ts';
import { distinct, invalid, objectOf, optional } from '../../shared/validation/schema.ts';
import type { EditorialTask } from './editorial-contract.ts';

export const batchSize = 8;
const restrictedMarkers = /-----BEGIN [^-]+PRIVATE KEY-----|\b(?:github_pat_[\w_]{40,}|gh[pousr]_[A-Za-z0-9]{30,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|[0-9]{8}[A-HJ-NP-TV-Z]\b)|\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/i;

function documentId(value: unknown, path: string) {
  const id = text(value, path);
  return /^BOE-A-\d{4}-\d+$/.test(id) ? id : invalid(path, 'identificador BOE-A inválido.');
}

function provisionId(value: unknown, path: string) {
  const id = text(value, path);
  return /^[\w.-]{1,60}$/.test(id) && id !== '.' && id !== '..' ? id : invalid(path, 'bloque inválido.');
}

const boeSelection = objectOf({
  id: identifier, publishedOn: date, modifyingId: documentId, baseId: documentId, block: provisionId, collectiveIds: optional(ids),
  expectedBeforeSha256: optional(digest), expectedAfterSha256: optional(digest),
});

function digest(value: unknown, path: string) {
  const hash = text(value, path);
  return /^[a-f0-9]{64}$/.test(hash) ? hash : invalid(path, 'huella SHA-256 inválida.');
}

export function readBoeSelections(value: unknown, today: string) {
  const items = list(value, 'selección BOE');
  if (!items.length || items.length > batchSize) throw new Error('El lote admite entre 1 y ' + batchSize + ' documentos.');
  const records = items.map((item, index) => boeSelection(item, 'selección BOE[' + index + ']'));
  distinct(records, ({ id }) => id, 'selección BOE');
  if (records.some(({ publishedOn }) => publishedOn > today)) throw new Error('El lote no admite publicaciones futuras.');
  if (records.some((item) => Boolean(item.expectedBeforeSha256) !== Boolean(item.expectedAfterSha256))) {
    throw new Error('La selección requiere las huellas de ambas redacciones.');
  }
  return records;
}

function scopes(dataset: Dataset, requested: readonly string[]) {
  const collectives = dataset.tables.collectives.filter(({ id }) => requested.includes(id)).map(({ id, name }) => ({ id, name }));
  if (collectives.length !== requested.length) throw new Error('El colectivo seleccionado no consta en el catálogo.');
  return collectives;
}

export function catalogTask(dataset: Dataset, changeId: string): EditorialTask | null {
  const change = dataset.shards.flatMap(({ changes }) => changes).find(({ id }) => id === changeId);
  if (!change || change.verification.status !== 'verified' || !change.before || !change.after) return null;
  const selectedArticles = new Set(change.affected.map(({ articleId }) => articleId));
  const excerpts: EditorialTask['excerpts'] = [
    { id: 'antes', side: 'before', kind: 'verified-note', text: change.before.text, sourceIds: change.before.evidenceIds },
    { id: 'despues', side: 'after', kind: 'verified-note', text: change.after.text, sourceIds: change.after.evidenceIds },
  ];
  const evidence = new Set(excerpts.flatMap(({ sourceIds }) => sourceIds));
  return {
    id: changeId, articles: dataset.tables.articles.filter(({ id }) => selectedArticles.has(id)).map(({ id, label }) => ({ id, label })),
    collectives: scopes(dataset, change.collectiveIds), excerpts,
    sources: dataset.tables.evidence.filter(({ id }) => evidence.has(id)).map(({ id, url, locator }) => ({ id, url, locator })),
  };
}

export async function officialBoeTask(
  dataset: Dataset, boe: Pick<ReturnType<typeof createBoeConnector>, 'block'>, selection: ReturnType<typeof boeSelection>,
): Promise<EditorialTask | null> {
  const collectives = scopes(dataset, selection.collectiveIds ?? []);
  const { data: { block }, source } = await boe.block(selection.baseId, selection.block);
  const versions = selectBoeVersions(block.versions, selection.modifyingId, selection.publishedOn);
  if (!versions || !versions.after.text.trim()) return null;
  const { before, after } = versions;
  const hash = (text: string) => createHash('sha256').update(text).digest('hex');
  if (selection.expectedBeforeSha256 && (!before || hash(before.text) !== selection.expectedBeforeSha256 ||
      hash(after.text) !== selection.expectedAfterSha256)) throw new Error('Las redacciones del BOE cambiaron desde la adquisición.');
  const parts = [{ id: 'antes', side: 'before' as const, version: before }, { id: 'despues', side: 'after' as const, version: after }]
    .flatMap(({ version, ...part }) => version?.text.trim() ? [{ ...part, version }] : []);
  return {
    id: selection.id,
    articles: [{ id: selection.id + '-bloque', label: block.title ?? selection.block }],
    collectives,
    excerpts: parts.map(({ id, side, version }) => ({ id, side, kind: 'official-excerpt', text: version.text, sourceIds: [id + '-boe'] })),
    sources: parts.map(({ id, version }) => ({
      id: id + '-boe', url: source.url, sha256: source.sha256,
      locator: selection.baseId + ', bloque ' + selection.block + ', redacción de ' + version.modifyingId +
        ', publicación ' + (version.publicationDate ?? 'pendiente'),
    })),
  };
}

export function canSendMaterial(task: EditorialTask): boolean {
  const sources = new Set(task.sources.map(({ id }) => id));
  return task.articles.length > 0 && task.excerpts.length > 0 &&
    task.excerpts.every(({ text, sourceIds }) => Boolean(text.trim()) && !restrictedMarkers.test(text) &&
      sourceIds.length > 0 && sourceIds.every((id) => sources.has(id)));
}

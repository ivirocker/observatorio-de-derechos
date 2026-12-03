import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aiStatuses, parseWeeklyAiReview, parseWeeklyBatch, parseWeeklyIndex, parseWeeklyStatus, weeklyIndexPath,
  weeklyPath, weeklyRecheckPath, weeklyStatusPath } from '../../shared/model/weekly.ts';
import type { WeeklyBatch, WeeklyIndex, WeeklyStatus } from '../../shared/model/weekly.ts';
import { object } from '../../shared/validation/fields.ts';
import { readBoeSelections } from '../ai/tasks.ts';
import { writeJson } from '../history/checkpoints.ts';

const publicData = new URL('../../public/data/', import.meta.url);
const weeklyAiBatchSize = 4;
const selectionPath = new URL('../../local/weekly/ai-selection.json', import.meta.url);

const read = async (target: URL | string): Promise<unknown> => JSON.parse(await readFile(target, 'utf8'));

export async function writeWeeklyJson(root: URL, path: string, value: unknown) {
  const file = fileURLToPath(new URL(path, root));
  await writeJson(dirname(file), basename(file), value, 2);
}

export async function weeklyStatus(root: URL, index: WeeklyIndex, now: Date): Promise<WeeklyStatus> {
  if (index.status) return parseWeeklyStatus(await read(new URL(weeklyStatusPath, root)), index.batches);
  return { schemaVersion: 1, recordedAt: now.toISOString(), rechecks: [], ai: [], runId: null };
}

export async function openWeeklyState(root: URL, index: WeeklyIndex, now: Date) {
  const status = await weeklyStatus(root, index, now);
  const snapshots = new Map(status.rechecks.filter(({ snapshotAt }) => snapshotAt !== null).map((item) => [item.end, item]));
  const originals: WeeklyBatch[] = [];
  const batches: WeeklyBatch[] = [];
  for (const end of index.batches) {
    const original = parseWeeklyBatch(await read(new URL(weeklyPath(end), root)), end);
    originals.push(original);
    const snapshot = snapshots.get(original.to);
    if (snapshot) {
      const recovered = parseWeeklyBatch(await read(new URL(weeklyRecheckPath(original.to), root)), original.to, original.from);
      if (recovered.capturedAt !== snapshot.snapshotAt) throw new Error('El reintento semanal no coincide con su registro.');
      batches.push(recovered);
    } else batches.push(original);
  }
  return { status, originals, batches };
}

export function weeklyAiId(item: Pick<WeeklyBatch['comparisons'][number], 'id' | 'previousLaw' | 'block' | 'beforeSha256' | 'afterSha256'>) {
  const key = [item.id, item.previousLaw, item.block, item.beforeSha256, item.afterSha256];
  return 'semanal-' + createHash('sha256').update(JSON.stringify(key)).digest('hex');
}

export function prepareAiSelection(batches: readonly WeeklyBatch[], state: WeeklyStatus, now: Date) {
  const outcomes = new Map(state.ai.map((item) => [item.selection.id, item]));
  const day = now.toISOString().slice(0, 10);
  const comparisons = new Map(batches.flatMap(({ comparisons }) => comparisons).map((item) => [weeklyAiId(item), item]));
  return [...comparisons].filter(([id]) => {
    const result = outcomes.get(id);
    return !result || (result.status !== 'pending-editorial-review' && result.status !== 'pending-material' && result.attemptedAt.slice(0, 10) < day);
  }).sort(([a, first], [b, second]) => (outcomes.get(a)?.attemptedAt ?? '').localeCompare(outcomes.get(b)?.attemptedAt ?? '') ||
    first.day.localeCompare(second.day) || first.id.localeCompare(second.id) || a.localeCompare(b))
    .slice(0, weeklyAiBatchSize).map(([id, item]) => ({ id, publishedOn: item.day, modifyingId: item.id,
      baseId: item.previousLaw, block: item.block, expectedBeforeSha256: item.beforeSha256, expectedAfterSha256: item.afterSha256 }));
}

export async function recordWeeklyAi(file: string, options: { root?: URL; selection?: URL; now?: Date; runId?: string } = {}) {
  const { root = publicData, selection = selectionPath, now = new Date(), runId = process.env.GITHUB_RUN_ID } = options;
  const recordedAt = now.toISOString();
  const index = parseWeeklyIndex(await read(new URL(weeklyIndexPath, root)), 'índice semanal');
  const state = await weeklyStatus(root, index, now);
  const expected = new Map(readBoeSelections(await read(selection), index.batches.at(-1) ?? '').map((item) => [item.id, item]));
  if ((await stat(file)).size > 32_768) throw new Error('El registro de IA supera su tamaño permitido.');
  const { results } = object(await read(file), 'informe del lote de IA');
  if (!Array.isArray(results) || results.length !== expected.size) throw new Error('El registro de IA no coincide con el lote preparado.');
  const outcomes = new Map(state.ai.map((item) => [item.selection.id, item]));
  for (const raw of results) {
    const { id, status: rawStatus, review } = object(raw, 'resultado de IA');
    const status = aiStatuses.find((choice) => choice === (rawStatus === 'cached' ? 'pending-editorial-review' : rawStatus));
    const selected = typeof id === 'string' ? expected.get(id) : undefined;
    if (!selected?.expectedBeforeSha256 || !selected.expectedAfterSha256 || !status) throw new Error('Resultado ajeno al lote preparado de IA.');
    if (selected.id !== weeklyAiId({ id: selected.modifyingId, previousLaw: selected.baseId, block: selected.block,
      beforeSha256: selected.expectedBeforeSha256, afterSha256: selected.expectedAfterSha256 })) {
      throw new Error('La identidad del lote de IA no coincide con las redacciones.');
    }
    expected.delete(selected.id);
    const { collectiveIds, ...key } = selected;
    if (collectiveIds !== undefined) throw new Error('El lote semanal no declara colectivos sin revisión.');
    outcomes.set(selected.id, { selection: { ...key, expectedBeforeSha256: selected.expectedBeforeSha256,
      expectedAfterSha256: selected.expectedAfterSha256 }, status, attemptedAt: recordedAt,
    review: review === undefined ? undefined : parseWeeklyAiReview(review, 'metadatos de revisión') });
  }
  const updated = parseWeeklyStatus({ ...state, recordedAt, runId: runId ?? null, ai: [...outcomes.values()] }, index.batches);
  await writeWeeklyJson(root, weeklyStatusPath, updated);
  if (!index.status) await writeWeeklyJson(root, weeklyIndexPath, { ...index, status: 'status.json' });
  return { processed: results.length, pendingEditorialReview: updated.ai.filter(({ status }) => status === 'pending-editorial-review').length };
}

export async function inspectWeeklyAi(id: string) {
  const index = parseWeeklyIndex(await read(new URL(weeklyIndexPath, publicData)), 'índice semanal');
  const state = await weeklyStatus(publicData, index, new Date());
  const result = state.ai.find(({ selection }) => selection.id === id);
  if (!result) throw new Error('El registro semanal no contiene esa tarea de IA.');
  return [result.selection];
}

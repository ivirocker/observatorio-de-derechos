import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { identifier } from '../../shared/validation/fields.ts';
import { writeJson } from '../history/checkpoints.ts';
import { madridDay } from '../history/period.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { createSourceClient } from '../sources/http.ts';
import { validatePublicData } from '../validation/public-data.ts';
import { congressReviewTask, loadCongressRows, recordCongressReview } from './congress-review.ts';
import { congressAcquisitionState, deferIdenticalEditorialAttempt, loadEditorialAttempts } from './congress-attempts.ts';
import { congressProductivity, loadAuditStates, prioritizeCongressAi } from './productivity.ts';
import { runEditorialBatch } from './batch.ts';
import type { BatchResult } from './batch.ts';
import type { EditorialTask } from './editorial-contract.ts';
import { batchSize, canSendMaterial, catalogTask, officialBoeTask, readBoeSelections } from './tasks.ts';
import { createWorkersAiProvider, workersAiDailyBudget, workersAiModel, workersAiProfile } from './workers-ai.ts';

const state = fileURLToPath(new URL('../../local/ai/', import.meta.url));
const sourceCache = fileURLToPath(new URL('../../local/source-cache/', import.meta.url));

/** Choose a bounded, deterministic daily rotation of eligible, already verified catalogue entries. */
export function dailyCatalogReviewIds(ids: readonly string[], day: string, limit = 2): string[] {
  const unique = [...new Set(ids)].sort();
  if (!unique.length || limit <= 0) return [];
  const ordinal = Math.floor(Date.parse(day + 'T00:00:00Z') / 86_400_000);
  if (!Number.isFinite(ordinal)) throw new Error('Día de revisión inválido.');
  const offset = ((ordinal * limit) % unique.length + unique.length) % unique.length;
  return Array.from({ length: Math.min(limit, unique.length) }, (_, i) => unique[(offset + i) % unique.length]!);
}

export async function aiCommand(args: string[]) {
  if (args.length === 2 && args[0] === 'record-congress' && args[1]) return recordCongressReview(args[1],state,congressAcquisitionState);
  if (args.length === 1 && args[0] === 'plan-productivity') {
    return congressProductivity(await loadCongressRows(), madridDay(), await loadAuditStates());
  }
  if (args.length === 1 && args[0] === 'select-catalog') {
    const dataset = await validatePublicData();
    const day = new Date().toISOString().slice(0, 10);
    const today = madridDay();
    const rows = await loadCongressRows();
    const plan = congressProductivity(rows,today);
    const attempts = await loadEditorialAttempts();
    const tasks = new Map(rows.flatMap(row=>{const task=congressReviewTask(row);return task?[[task.id,task] as const]:[];}));
    const parliament = plan.candidates.filter(item => {
      const task = tasks.get(item.id);
      return item.aiEligible && task && !deferIdenticalEditorialAttempt(attempts[item.id],task,today);
    });
    const deferredIdentical = tasks.size-parliament.length;
    if (parliament.length) return {day,kind:'congress',ids:prioritizeCongressAi(parliament,today,(ids,_today,limit)=>dailyCatalogReviewIds(ids,day,limit)),eligible:parliament.length,deferredIdentical};
    const eligible = dataset.shards.flatMap(({ changes }) => changes).flatMap(({ id }) => {
      const task = catalogTask(dataset, id);
      return task && canSendMaterial(task) ? [id] : [];
    });
    return { day, kind:'catalog', ids: dailyCatalogReviewIds(eligible, day), eligible: eligible.length, deferredIdentical };
  }
  const { positionals, values } = parseArgs({
    args, allowPositionals: true, options: { live: { type: 'boolean' }, boe: { type: 'string' }, congress: { type: 'boolean' } },
  });
  const [action, ...ids] = positionals;
  if (action !== 'batch' || (values.boe !== undefined ? !values.boe || ids.length > 0 : !ids.length || ids.length > batchSize)) {
    throw new Error('Usa ai batch ID... [--live] o ai batch --boe RUTA_JSON [--live].');
  }
  if (values.boe && values.congress) throw Error('Selecciona BOE o Congreso, no ambos.');
  const live = values.live ?? false;
  const dailyBudget = workersAiDailyBudget(process.env);
  const provider = live ? createWorkersAiProvider(process.env) : null;
  const dataset = await validatePublicData();
  const tasks: EditorialTask[] = [];
  const rejected: BatchResult[] = [];
  const order: string[] = [];
  function collect(id: string, task: EditorialTask | null, status: 'pending-source' | 'pending-material' = 'pending-material') {
    order.push(id);
    if (task) tasks.push(task);
    else rejected.push({ id, status });
  }
  if (values.boe) {
    const file = await stat(values.boe);
    if (!file.isFile() || file.size > 16 * 1024) throw new Error('La selección BOE debe ser un JSON de hasta 16 KiB.');
    const selections = readBoeSelections(JSON.parse((await readFile(values.boe, 'utf8')).replace(/^\uFEFF/, '')), madridDay());
    const boe = createBoeConnector(createSourceClient({ cacheDirectory: sourceCache, maxRequests: batchSize * 2, attempts: 2 }));
    for (const selection of selections) {
      try {
        collect(selection.id, await officialBoeTask(dataset, boe, selection));
      } catch {
        collect(selection.id, null, 'pending-source');
      }
    }
  } else if (values.congress) {
    const rows = new Map((await loadCongressRows()).flatMap(row => {
      const task=congressReviewTask(row);
      return task ? [[task.id,task] as const] : [];
    }));
    for (const id of new Set(ids.map(id=>identifier(id,'votación')))) collect(id,rows.get(id) ?? null);
  } else {
    const changeIds = new Set(ids.map((id) => identifier(id, 'ficha')));
    for (const id of changeIds) collect(id, catalogTask(dataset, id));
  }
  const results = [...rejected, ...await runEditorialBatch(tasks, {
    directory: state, profile: workersAiProfile, live, provider, dailyBudget,
  })];
  const byId = new Map(results.map((result) => [result.id, result]));
  const report = {
    provider: workersAiProfile.id, model: workersAiModel, mode: live ? 'live' : 'plan', dailyBudget,
    results: order.map((id) => byId.get(id)),
  };
  if (live) await writeJson(state, 'last-batch.json', { ...report, recordedAt: new Date().toISOString() }, 2);
  return report;
}

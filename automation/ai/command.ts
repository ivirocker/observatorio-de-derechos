import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { identifier } from '../../shared/validation/fields.ts';
import { writeJson } from '../history/checkpoints.ts';
import { madridDay } from '../history/period.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { createSourceClient } from '../sources/http.ts';
import { validatePublicData } from '../validation/public-data.ts';
import { runEditorialBatch } from './batch.ts';
import type { BatchResult } from './batch.ts';
import type { EditorialTask } from './editorial-contract.ts';
import { batchSize, catalogTask, officialBoeTask, readBoeSelections } from './tasks.ts';
import { createWorkersAiProvider, workersAiDailyBudget, workersAiModel, workersAiProfile } from './workers-ai.ts';

const state = fileURLToPath(new URL('../../local/ai/', import.meta.url));
const sourceCache = fileURLToPath(new URL('../../local/source-cache/', import.meta.url));

export async function aiCommand(args: string[]) {
  const { positionals, values } = parseArgs({
    args, allowPositionals: true, options: { live: { type: 'boolean' }, boe: { type: 'string' } },
  });
  const [action, ...ids] = positionals;
  if (action !== 'batch' || (values.boe !== undefined ? !values.boe || ids.length > 0 : !ids.length || ids.length > batchSize)) {
    throw new Error('Usa ai batch ID... [--live] o ai batch --boe RUTA_JSON [--live].');
  }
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

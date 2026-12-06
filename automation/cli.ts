import { fileURLToPath } from 'node:url';
import { readFile, stat } from 'node:fs/promises';
import { analysisDraftInput, analysisDraftRequest, reviewAssistedProposal } from './ai/analysis-draft.ts';
import { aiCommand } from './ai/command.ts';
import { assessChange } from '../shared/analysis/assessment.ts';
import { workersAiStatus } from './ai/workers-ai.ts';
import { historyCommand } from './history/commands.ts';
import { createBoeConnector } from './sources/boe.ts';
import { createCongressConnector } from './sources/congress.ts';
import { createSourceClient, sharedSourceCacheDirectory } from './sources/http.ts';
import { validatePublicData } from './validation/public-data.ts';
import { acquireWeekly } from './weekly/acquire.ts';
import { inspectWeeklyAi, recordWeeklyAi } from './weekly/state.ts';

const cacheDirectory = fileURLToPath(new URL('../local/source-cache/', import.meta.url));

function write(result: unknown) {
  console.log(JSON.stringify(result, null, 2));
}

function numeric(value: string | undefined, fallback: number): number {
  return value === undefined ? fallback : /^\d+$/.test(value) ? Number(value) : Number.NaN;
}

async function boe(args: string[]) {
  const connector = createBoeConnector(createSourceClient({ cacheDirectory }));
  const [action, first, second, third, fourth] = args;
  if (action && /^\d{4}-\d{2}-\d{2}$/.test(action) && args.length === 1) {
    const { source, data } = await connector.summary(action);
    return { date: action, count: data.length, candidateIds: data.map(({ id }) => id), source };
  }
  if (action === 'summary' && first && args.length === 2) return connector.summary(first);
  if (action === 'list' && first && second && args.length <= 5) {
    return connector.list(first, second, numeric(third, 0), numeric(fourth, 20));
  }
  if (first && args.length === 2) {
    switch (action) {
      case 'metadata': return connector.metadata(first);
      case 'analysis': return connector.analysis(first);
      case 'index': return connector.index(first);
      case 'text': return connector.text(first);
    }
  }
  if (first && second && args.length === 3) {
    if (action === 'block') return connector.block(first, second);
    if (action === 'original') return connector.original(first, second);
  }
  throw new Error('BOE admite summary FECHA, list DESDE HASTA [OFFSET] [LIMITE], metadata|analysis|index|text ID, block ID BLOQUE u original FECHA ID.');
}

async function congress(args: string[]) {
  const connector = createCongressConnector(createSourceClient({ cacheDirectory: sharedSourceCacheDirectory() }));
  const [action, first, flag, file] = args;
  if (action === 'activity' && first && (args.length === 2 || (args.length === 3 && flag === '--check-pdfs'))) {
    return connector.activity(first, flag === '--check-pdfs');
  }
  if (first && (args.length === 2 || (args.length === 4 && flag === '--file' && file))) {
    if (action === 'initiatives') return connector.initiatives(first, file);
    if (action === 'vote') return connector.vote(first, file);
    if (action === 'document') return connector.document(first, file);
  }
  throw new Error('Congreso admite vote|initiatives URL [--file RUTA_JSON], document URL [--file RUTA_PDF] o activity RUTA_JSON [--check-pdfs].');
}

async function analysis(args: string[]) {
  const [id, flag, file] = args;
  if (!id || (args.length !== 1 && !(args.length === 2 && flag === '--request') &&
    !(args.length === 3 && flag === '--draft' && file))) {
    throw new Error('Análisis admite ID [--request | --draft RUTA_JSON].');
  }
  const { tables, shards } = await validatePublicData();
  const shard = shards.find(({ changes }) => changes.some((change) => change.id === id));
  const change = shard?.changes.find((entry) => entry.id === id);
  if (!change) throw new Error('No hay una ficha verificada con ese identificador.');
  const assessment = assessChange(change, shard?.analyses.find(({ changeId }) => changeId === id));
  if (flag === '--request') return analysisDraftRequest(analysisDraftInput(tables, change, assessment));
  if (flag === '--draft' && file) {
    const draft = await stat(file);
    if (!draft.isFile() || draft.size > 64 * 1024) throw new Error('Se requiere un archivo de propuesta JSON de hasta 64 KiB.');
    return reviewAssistedProposal(analysisDraftInput(tables, change, assessment), JSON.parse(await readFile(file, 'utf8')));
  }
  const evidenceIds = new Set([...assessment.evidenceIds, ...assessment.byCollective.flatMap((item) => item.evidenceIds)]);
  return { ...assessment, evidence: tables.evidence.filter(({ id: sourceId }) => evidenceIds.has(sourceId)) };
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'history') return write(await historyCommand(args));
  if (command === 'boe') return write(await boe(args));
  if (command === 'congress') return write(await congress(args));
  if (command === 'analysis') return write(await analysis(args));
  if (command === 'ai') return write(await aiCommand(args));
  if (command === 'weekly' && args.length === 0) {
    await validatePublicData();
    return write(await acquireWeekly());
  }
  if (command === 'weekly' && args.length === 2 && args[0] === '--record-ai' && args[1]) return write(await recordWeeklyAi(args[1]));
  if (command === 'weekly' && args.length === 2 && args[0] === '--inspect-ai' && args[1]) return write(await inspectWeeklyAi(args[1]));
  if (command !== 'validate' && command !== 'check') throw new Error('Usa validate, check, boe, congress, history, analysis, ai o weekly.');

  const { manifest, shards } = await validatePublicData();
  const count = shards.reduce((sum, shard) => sum + shard.changes.length, 0);
  console.log('Corte ' + manifest.dataVersion + ' válido. Fichas: ' + count + '.');
  if (command === 'check') {
    console.log('Workers AI: ' + workersAiStatus(process.env) + '. Comprobación local de solo lectura.');
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Error desconocido.';
  console.error(message);
  process.exitCode = 1;
});

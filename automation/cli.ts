import { workersAiStatus } from './ai/workers-ai.ts';
import { extractBoeCandidates } from './legislation/boe-summary.ts';
import { fetchBoeSummary } from './sources/boe.ts';
import { validatePublicData } from './validation/public-data.ts';

async function main() {
  const [command, argument] = process.argv.slice(2);
  if (command === 'boe') {
    if (!argument) throw new Error('Indica la fecha del sumario en formato AAAA-MM-DD.');
    const candidates = extractBoeCandidates(await fetchBoeSummary(argument));
    console.log(JSON.stringify({ date: argument, count: candidates.length, candidateIds: candidates.map(({ id }) => id) }, null, 2));
    return;
  }
  if (command !== 'validate' && command !== 'check') throw new Error('Usa validate, check o boe.');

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

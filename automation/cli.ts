import { readFile } from 'node:fs/promises';
import { workersAiStatus } from './ai/workers-ai.ts';
import { extractBoeCandidates } from './legislation/boe-summary.ts';
import { fetchBoeSummary } from './sources/boe.ts';
import { releasePath } from '../shared/model/catalog.ts';
import { parseManifest, parseRelease } from '../shared/validation/catalog.ts';

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(new URL('../public/data/' + path, import.meta.url), 'utf8'));
}

async function main() {
  const [command, argument] = process.argv.slice(2);
  if (command === 'boe') {
    if (!argument) throw new Error('Indica la fecha del sumario en formato AAAA-MM-DD.');
    const candidates = extractBoeCandidates(await fetchBoeSummary(argument));
    console.log(JSON.stringify({ date: argument, count: candidates.length, candidateIds: candidates.map(({ id }) => id) }, null, 2));
    return;
  }
  if (command !== 'validate' && command !== 'check') throw new Error('Usa validate, check o boe.');

  const manifest = parseManifest(await readJson('manifest.json'));
  const release = parseRelease(await readJson(releasePath(manifest)), manifest);
  console.log('Corte ' + release.dataVersion + ' válido. Fichas: ' + release.changes.length + '.');
  if (command === 'check') {
    console.log('Workers AI: ' + workersAiStatus(process.env) + '. Comprobación local de solo lectura.');
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Error desconocido.';
  console.error(message);
  process.exitCode = 1;
});

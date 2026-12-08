import { blockedRetryEligible } from '../../shared/model/ficha-policy.ts';
import { readFile, readdir } from 'node:fs/promises';
import { createBoeConnector } from '../sources/boe.ts';
import { createSourceClient, sharedSourceCacheDirectory, SourceError, type SourceReference } from '../sources/http.ts';
import { writeJson } from './checkpoints.ts';
import { count, date, list, object, text } from '../../shared/validation/fields.ts';
import { isRightsCategory } from '../../shared/model/rights-taxonomy.ts';
import { parseBoeReviewCoverage } from '../../shared/data/parliamentary.ts';
import { extendBoeTail, type BoeCandidate, type BoeTail } from './boe-tail.ts';
import { madridDay } from './period.ts';

const directory = 'data/history';
const file = 'boe-review.json';
export type Checkpoint = {
  attempts: number; attemptedOn: string; error?: string; consecutiveFailures?: number;
  errorStage?: 'metadata' | 'analysis';
  original?: { source: SourceReference; summarySource: SourceReference; title: string; published: string; rank: string | null };
  originalError?: string;
  metadata?: { source: SourceReference; rank: string | null; published: string | null; consolidated: string | null };
  analysis?: { source: SourceReference; subjects: string[]; previous: string[]; following: string[] };
};
type Queue = { schemaVersion: 1; items: Record<string, Checkpoint>; days?: BoeTail };

async function inventory() {
  const sources = (await readdir(directory)).filter((name) => /^\d{4}\.json$/.test(name)).sort();
  const candidates = new Map<string, BoeCandidate>();
  const years = [];
  let archivedThrough: string | undefined;
  for (const source of sources) {
    const row = object(JSON.parse(await readFile(directory + '/' + source, 'utf8')), source);
    if (row.schemaVersion !== 1) throw new Error('Inventario histórico incompatible.');
    const totals = object(row.totals, 'totales de adquisición');
    const period = object(row.period, 'periodo de adquisición');
    const year = source.slice(0, 4);
    archivedThrough = date(period.to, 'fin del inventario');
    if (!archivedThrough.startsWith(year + '-')) throw new Error('Fecha fuera del año del inventario.');
    let countForYear = 0;
    for (const value of list(row.candidates, 'candidatos del inventario')) {
      const [rawDay, rawId, rawThemes, rank, amendment] = list(value, 'candidato documental');
      const id = text(rawId, 'identificador BOE');
      const day = date(rawDay, 'fecha del sumario');
      const themes = list(rawThemes, 'temas del inventario');
      if (!/^BOE-A-\d{4}-\d+$/.test(id) || !day.startsWith(year + '-') || typeof amendment !== 'boolean' ||
          !themes.every((theme) => typeof theme === 'string' && isRightsCategory(theme))) {
        throw new Error('Candidato documental inválido.');
      }
      if (!candidates.has(id)) {
        candidates.set(id, { id, day, rank: count(rank, 'prioridad'), amendment });
        countForYear += 1;
      }
    }
    years.push({ year, acquired: count(totals.retrieved, 'sumarios'), noEdition: count(totals['not-published'], 'sin edición'), candidates: countForYear, acquisitionErrors: 0 });
  }
  if (!archivedThrough) throw new Error('No se encuentra el inventario histórico del BOE.');
  return { candidates, years, archivedThrough };
}

/** Reserve at most two of the existing logical slots for one eligible 404.
 * Keep a slot for a new publication; preserve the consolidated-service error even after original recovery. */
export function planBoeReview(ordered: readonly BoeCandidate[], items: Readonly<Record<string, Checkpoint>>, recent: ReadonlySet<string>, remaining: number) {
  const fresh = ordered.find(({ id }) => recent.has(id) && !items[id]?.error);
  const batch = fresh ? [fresh, ...ordered.filter(({ id }) => id !== fresh.id)] : [...ordered];
  const recovery = remaining >= 3 ? batch.find(({ id }) => items[id]?.error === 'http-404' && !items[id]?.metadata && !items[id]?.original) : undefined;
  return { normal: batch.filter(({id}) => id !== recovery?.id).slice(0, Math.max(0, remaining - (recovery ? 2 : 0))), recovery };
}

export async function recoverBoeOriginal(entry: Checkpoint, candidate: BoeCandidate, today: string, boe: Pick<ReturnType<typeof createBoeConnector>, 'original'>) {
  entry.attempts += 1;
  entry.attemptedOn = today;
  try {
    const { source, data } = await boe.original(candidate.day,candidate.id);
    // This is a distinct original publication, not evidence that consolidated legislation exists or is in force.
    entry.original = { source, summarySource: data.summarySource, title: data.metadata.title, published: candidate.day, rank: data.metadata.rank?.code ?? null };
    delete entry.originalError;
    // The existing 404 and consecutive failures still apply to the consolidated-service task.
  } catch (error) {
    entry.originalError = error instanceof SourceError ? error.category + (error.status ? '-' + error.status : '') : 'format';
    entry.consecutiveFailures = (entry.consecutiveFailures ?? 1) + 1;
  }
}

export async function reviewBoe(limit: number) {
  const { candidates, years, archivedThrough } = await inventory();
  let queue: Queue = { schemaVersion: 1, items: {} };
  try { queue = JSON.parse(await readFile(directory + '/' + file, 'utf8')) as Queue; }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  if (queue.schemaVersion !== 1) throw new Error('Versión de revisión del BOE incompatible.');
  const today = madridDay();
  const client = createSourceClient({ attempts: 1, maxRequests: limit, timeoutMs: 8_000, cacheDirectory: sharedSourceCacheDirectory() });
  const boe = createBoeConnector(client);
  const tail = queue.days ??= {};
  const spent = await extendBoeTail(client, tail, archivedThrough, today, Math.floor(limit / 2));
  const recent = new Set<string>();
  const yearRows = new Map(years.map((row) => [row.year, row]));
  let latestResolved = archivedThrough;
  for (const [day, value] of Object.entries(tail)) {
    if (date(day, 'día del inventario posterior') <= archivedThrough) continue;
    const year = day.slice(0, 4);
    const row = yearRows.get(year) ?? { year, acquired: 0, noEdition: 0, candidates: 0, acquisitionErrors: 0 };
    yearRows.set(year, row);
    if (value.state === 'failed') {
      row.acquisitionErrors += 1;
      continue;
    }
    if (day > latestResolved) latestResolved = day;
    if (value.state === 'not-published') {
      row.noEdition += 1;
      continue;
    }
    row.acquired += 1;
    for (const entry of value.candidates) {
      if (entry.day !== day || !/^BOE-A-\d{4}-\d+$/.test(entry.id)) throw new Error('Candidato del sumario posterior inválido.');
      if (candidates.has(entry.id)) continue;
      candidates.set(entry.id, entry);
      recent.add(entry.id);
      row.candidates += 1;
    }
  }
  const items = queue.items;
  const ordered = [...candidates.values()].filter(({ id }) => !items[id]?.analysis && (!items[id]?.error || blockedRetryEligible(today,items[id]?.attemptedOn,items[id]?.consecutiveFailures ?? 1))).sort((a, b) => {
    const priority = (id: string) => items[id]?.error ? -(items[id]?.attempts ?? 1) : items[id]?.metadata ? 1 : 0;
    return priority(b.id) - priority(a.id) || b.rank - a.rank || Number(b.amendment) - Number(a.amendment) || a.day.localeCompare(b.day);
  });
  const remaining = limit - spent;
  const { normal, recovery } = planBoeReview(ordered,items,recent,remaining);
  for (const { id } of normal) {
    const entry = items[id] ?? { attempts: 0, attemptedOn: today };
    entry.attempts += 1;
    entry.attemptedOn = today;
    try {
      if (!entry.metadata) {
        const { source, data } = await boe.metadata(id);
        entry.metadata = { source, rank: data.rank?.code ?? null, published: data.publicationDate, consolidated: data.consolidatedHtml };
      } else {
        const { source, data } = await boe.analysis(id);
        const references = (entries: typeof data.previous) => [...new Set(entries.map(({ id }) => id).filter((value) => /^BOE-[A-Z]-\d{4}-\d+$/.test(value)))];
        entry.analysis = { source, subjects: data.subjects.flatMap(({ code }) => code && /^\d+$/.test(code) ? [code] : []),
          previous: references(data.previous), following: references(data.following) };
      }
      delete entry.error;
      delete entry.errorStage;
      entry.consecutiveFailures = 0;
    } catch (error) {
      entry.consecutiveFailures = (entry.consecutiveFailures ?? 0) + 1;
      entry.error = error instanceof SourceError ? error.category + (error.status ? '-' + error.status : '') : 'format';
      entry.errorStage = entry.metadata ? 'analysis' : 'metadata';
    }
    items[id] = entry;
  }
  if (recovery) {
    const entry = items[recovery.id];
    if (!entry) throw Error('Punto de control de recuperación ausente.');
    await recoverBoeOriginal(entry,recovery,today,boe);
  }
  console.error('BOE PRODUCTIVITY', JSON.stringify({
    originalRecovered: Object.values(items).filter(entry=>entry.original).length,
    consolidated404: Object.values(items).filter(entry=>entry.error==='http-404').length,
    originalBlocked: Object.values(items).filter(entry=>entry.originalError).length,
    formatPending: Object.values(items).filter(entry=>entry.error==='format').length,
  }));
  const byYear = [...yearRows.values()].sort((a, b) => a.year.localeCompare(b.year)).map((row) => {
    const records = [...candidates.values()].filter(({ day }) => day.startsWith(row.year + '-')).flatMap(({ id }) => items[id] ?? []);
    return { ...row, metadata: records.filter(({ metadata }) => metadata).length, analyses: records.filter(({ analysis }) => analysis).length,
      errors: records.filter(({ error }) => error).length };
  });
  const report = parseBoeReviewCoverage({ schemaVersion: 1, lastAttempt: today, latestResolved, years: byYear });
  await writeJson(directory, file, queue);
  await writeJson('public/data', 'boe-review-coverage.json', report);
  if (process.env.OBSERVATORIO_SOURCE_CACHE === '1') console.error('SOURCE CACHE boe-review', JSON.stringify(client.metrics()));
  return report;
}

if (import.meta.main) {
  const argument = process.argv[2] ?? '8';
  if (!/^(?:[1-9]|1\d|20)$/.test(argument)) throw new Error('El lote debe ser de 1 a 20 trabajos.');
  console.log(JSON.stringify(await reviewBoe(Number(argument))));
}

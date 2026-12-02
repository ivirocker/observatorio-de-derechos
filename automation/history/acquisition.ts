import type { createBoeConnector } from '../sources/boe.ts';
import { SourceError } from '../sources/http.ts';
import type { Checkpoints, DayCheckpoint } from './checkpoints.ts';
import { days, type HistoryPeriod } from './period.ts';
import { normalize, select, themeIds, type Theme } from './selection.ts';

type Boe = ReturnType<typeof createBoeConnector>;
type CoverageState = DayCheckpoint['state'] | 'unreviewed';
type Span = { from: string; to: string; days: number; state: CoverageState };

export async function scanHistory(
  boe: Pick<Boe, 'summary'>, store: Checkpoints, period: HistoryPeriod, limit: number, retry = false,
) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error('El lote admite entre 1 y 20 fechas.');
  const index = await store.index();
  const attempted: { day: string; state: DayCheckpoint['state']; httpStatus?: number | null }[] = [];
  let stopped: 'batch-limit' | 'source-failure' | 'end-of-period' = 'end-of-period';
  for (const day of days(period.from, period.to)) {
    if (index.get(day) === true || (!retry && index.has(day))) continue;
    if (attempted.length >= limit) {
      stopped = 'batch-limit';
      break;
    }
    let outcome: DayCheckpoint;
    try {
      const { source, data } = await boe.summary(day);
      outcome = { schemaVersion: 1, day, state: 'retrieved', source, entries: data };
    } catch (error) {
      const status = error instanceof SourceError ? error.status ?? null : null;
      outcome = { schemaVersion: 1, day, state: status === 404 ? 'unavailable' : 'failed', httpStatus: status, attemptedAt: new Date().toISOString() };
    }
    await store.save(outcome);
    attempted.push({ day, state: outcome.state, ...(outcome.state === 'retrieved' ? {} : { httpStatus: outcome.httpStatus }) });
    if (outcome.state === 'failed') {
      stopped = 'source-failure';
      break;
    }
  }
  return { period, attempted, stopped };
}

export async function reportHistory(store: Checkpoints, period: HistoryPeriod, options: { theme?: Theme; query?: string; maxCandidates?: number } = {}) {
  const totals: Record<CoverageState, number> = { retrieved: 0, unavailable: 0, failed: 0, unreviewed: 0 };
  const spans: Span[] = [];
  const sources: { day: string; source: Extract<DayCheckpoint, { state: 'retrieved' }>['source'] }[] = [];
  const documents = new Map<string, ReturnType<typeof select> & { day: string }>();
  const conflicts = new Set<string>();
  const index = await store.index();
  for (const day of days(period.from, period.to)) {
    const exists = index.get(day);
    const checkpoint = exists === undefined ? null : await store.read(day, exists);
    const state = checkpoint?.state ?? 'unreviewed';
    totals[state] += 1;
    const tail = spans.at(-1);
    if (tail?.state === state) {
      tail.to = day;
      tail.days += 1;
    } else spans.push({ from: day, to: day, days: 1, state });
    if (checkpoint?.state !== 'retrieved') continue;
    sources.push({ day, source: checkpoint.source });
    for (const entry of checkpoint.entries) {
      const previous = documents.get(entry.id);
      if (previous && (previous.day !== day || previous.title !== entry.title ||
        JSON.stringify(previous.original) !== JSON.stringify(entry.original))) conflicts.add(entry.id);
      if (!previous) documents.set(entry.id, { day, ...select(entry) });
    }
  }
  for (const id of conflicts) documents.delete(id);
  const unique = [...documents.values()];
  const byCategory = themeIds.map((id) => ({ id, candidates: unique.filter((entry) => entry.categories.includes(id)).length }));
  const query = normalize(options.query ?? '');
  const ranked = unique.filter((entry) => (query ? normalize(entry.title + ' ' + entry.id).includes(query) : entry.priority > 0) &&
      (!options.theme || entry.categories.includes(options.theme)))
    .sort((a, b) => b.priority - a.priority || Number(b.amendmentSignal) - Number(a.amendmentSignal) || a.day.localeCompare(b.day) || a.id.localeCompare(b.id));
  return {
    period, totals, spans, sources, byCategory,
    uniqueDocuments: unique.length, conflictingIds: [...conflicts].sort(),
    matchingCandidates: ranked.length, candidates: ranked.slice(0, options.maxCandidates ?? 30),
    status: 'editorial-review-pending',
  };
}

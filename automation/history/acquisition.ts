import type { createBoeConnector } from '../sources/boe.ts';
import { SourceError } from '../sources/http.ts';
import type { BoeCalendar } from './calendar.ts';
import type { Checkpoints, DayCheckpoint } from './checkpoints.ts';
import { days, type HistoryPeriod } from './period.ts';
import { normalize, select, themeIds, type Theme } from './selection.ts';

type Boe = ReturnType<typeof createBoeConnector>;
type CoverageState = DayCheckpoint['state'] | 'unreviewed' | 'not-published';
type Span = { from: string; to: string; days: number; state: CoverageState };

export async function scanHistory(
  boe: Pick<Boe, 'summary'>, store: Checkpoints, period: HistoryPeriod, limit: number, retry = false,
) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error('El lote admite entre 1 y 20 fechas.');
  const [index, calendars] = await Promise.all([store.index(), store.calendarIndex(period)]);
  const attempted: { day: string; state: DayCheckpoint['state']; httpStatus?: number | null }[] = [];
  let stopped: 'batch-limit' | 'source-failure' | 'end-of-period' = 'end-of-period';
  for (const day of days(period.from, period.to)) {
    if (calendars.has(day) || index.get(day) === true || (!retry && index.has(day))) continue;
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

async function* readPeriod(store: Checkpoints, period: HistoryPeriod, index: ReadonlyMap<string, boolean>) {
  const dates = [...days(period.from, period.to)];
  const readAhead = 16;
  for (let offset = 0; offset < dates.length; offset += readAhead) {
    yield* await Promise.all(dates.slice(offset, offset + readAhead).map(async (day) => {
      const exists = index.get(day);
      return { day, checkpoint: exists === undefined ? null : await store.read(day, exists) };
    }));
  }
}

export async function reportHistory(
  store: Checkpoints, period: HistoryPeriod, options: { theme?: Theme; query?: string; maxCandidates?: number; candidateOffset?: number } = {},
) {
  const totals: Record<CoverageState, number> = { retrieved: 0, unavailable: 0, failed: 0, unreviewed: 0, 'not-published': 0 };
  const spans: Span[] = [];
  const calendarSources = new Map<number, BoeCalendar>();
  const sources: { day: string; source: Extract<DayCheckpoint, { state: 'retrieved' }>['source'] }[] = [];
  const seen = new Set<string>();
  const conflicts = new Set<string>();
  const relevant = new Map<string, { categories: Theme[]; matches: boolean }>();
  const ranked: (ReturnType<typeof select> & { day: string })[] = [];
  const query = normalize(options.query ?? '');
  const offset = options.candidateOffset ?? 0;
  const limit = options.maxCandidates ?? 30;
  const [index, calendars] = await Promise.all([store.index(), store.calendarIndex(period)]);
  for await (const { day, checkpoint } of readPeriod(store, period, index)) {
    const calendar = calendars.get(day);
    const state = checkpoint?.state === 'retrieved' ? 'retrieved' : calendar ? 'not-published' : checkpoint?.state ?? 'unreviewed';
    if (state === 'not-published' && calendar) calendarSources.set(calendar.year, calendar);
    totals[state] += 1;
    const tail = spans.at(-1);
    if (tail?.state === state) {
      tail.to = day;
      tail.days += 1;
    } else spans.push({ from: day, to: day, days: 1, state });
    if (checkpoint?.state !== 'retrieved') continue;
    sources.push({ day, source: checkpoint.source });
    const daily = new Map<string, (typeof checkpoint.entries)[number]>();
    for (const entry of checkpoint.entries) {
      const previous = daily.get(entry.id);
      if (previous) {
        if (previous.title !== entry.title || JSON.stringify(previous.original) !== JSON.stringify(entry.original)) conflicts.add(entry.id);
      } else daily.set(entry.id, entry);
    }
    for (const entry of daily.values()) {
      if (seen.has(entry.id)) conflicts.add(entry.id);
      seen.add(entry.id);
      if (conflicts.has(entry.id)) continue;
      const selected = select(entry);
      const matches = (!options.theme || selected.categories.includes(options.theme)) &&
        (query ? normalize(selected.title + ' ' + selected.id).includes(query) : selected.priority > 0);
      if (matches || selected.categories.length) relevant.set(entry.id, { categories: selected.categories, matches });
      if (matches && limit > 0) ranked.push({ ...selected, day });
    }
  }
  const counts = new Map<Theme, number>();
  let matchingCandidates = 0;
  for (const [id, entry] of relevant) {
    if (conflicts.has(id)) continue;
    for (const category of entry.categories) counts.set(category, (counts.get(category) ?? 0) + 1);
    if (entry.matches) matchingCandidates += 1;
  }
  const candidates = ranked.filter(({ id }) => !conflicts.has(id))
    .sort((a, b) => b.priority - a.priority || Number(b.amendmentSignal) - Number(a.amendmentSignal) || a.day.localeCompare(b.day) || a.id.localeCompare(b.id))
    .slice(offset, offset + limit);
  return {
    period, totals, spans, sources, calendarSources: [...calendarSources.values()],
    byCategory: themeIds.map((id) => ({ id, candidates: counts.get(id) ?? 0 })),
    uniqueDocuments: seen.size - conflicts.size, conflictingIds: [...conflicts].sort(),
    matchingCandidates, candidateOffset: offset,
    nextOffset: limit > 0 && offset + limit < matchingCandidates ? offset + limit : null,
    candidates,
    status: 'editorial-review-pending',
  };
}

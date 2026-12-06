import { blockedRetryEligible, hasEssentialWeeklyGap } from '../../shared/model/ficha-policy.ts';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, rm } from 'node:fs/promises';
import { firstWeeklyDay, nextDay, parseWeeklyBatch, parseWeeklyIndex, parseWeeklyStatus,
  weeklyIndexPath, weeklyPath, weeklyRecheckPath, weeklyStatusPath } from '../../shared/model/weekly.ts';
import type { WeeklyBatch } from '../../shared/model/weekly.ts';
import { fetchBoeCalendar } from '../history/calendar.ts';
import type { BoeCalendar } from '../history/calendar.ts';
import { writeJson } from '../history/checkpoints.ts';
import { days, madridDay } from '../history/period.ts';
import { select } from '../history/selection.ts';
import { selectBoeVersions } from '../legislation/boe-versions.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { createSourceClient, sharedSourceCacheDirectory, SourceError, type SourceClient } from '../sources/http.ts';
import { collectCongress } from './parliament.ts';
import { openWeeklyState, prepareAiSelection, writeWeeklyJson } from './state.ts';

const publicData = new URL('../../public/data/', import.meta.url);
const workspace = new URL('../../local/weekly/', import.meta.url);
const sourceCache = fileURLToPath(new URL('../../local/source-cache/', import.meta.url));
type Boe = ReturnType<typeof createBoeConnector>;
type Ranked = ReturnType<typeof select> & { day: string };

export function nextWindow(batches: readonly string[], today: string) {
  const latest = batches.at(-1);
  const from = latest ? nextDay(latest) : firstWeeklyDay;
  const yesterday = new Date(Date.parse(today + 'T00:00:00Z') - 86_400_000).toISOString().slice(0, 10);
  if (from > yesterday) return null;
  const maximum = new Date(Date.parse(from + 'T00:00:00Z') + 13 * 86_400_000).toISOString().slice(0, 10);
  return { from, to: maximum < yesterday ? maximum : yesterday };
}

const hash = (value: string) => createHash('sha256').update(value).digest('hex');
function compactError(error: unknown) {
  return error instanceof SourceError ? error.category + (error.status ? ' HTTP ' + error.status : '') : 'formato';
}

export async function collectBoe(client: SourceClient, from: string, to: string) {
  const boe = createBoeConnector(client);
  const calendars = new Map<number, BoeCalendar>();
  const candidates = new Map<string, Ranked>();
  const seen = new Set<string>();
  const daily: WeeklyBatch['days'] = [];
  for (const day of days(from, to)) {
    try {
      const { source, data } = await boe.summary(day);
      const selected: string[] = [];
      for (const entry of data) {
        if (seen.has(entry.id)) throw new Error('El BOE repitió una referencia en dos fechas del lote.');
        seen.add(entry.id);
        const ranked = select(entry);
        if (!ranked.priority) continue;
        candidates.set(entry.id, { ...ranked, day });
        selected.push(entry.id);
      }
      daily.push({ day, outcome: 'edition', source, documents: data.length, candidates: selected.sort() });
    } catch (error) {
      if (!(error instanceof SourceError) || error.status !== 404) throw new Error('BOE ' + day + ' pendiente (' + compactError(error) + ').');
      const year = Number(day.slice(0, 4));
      const calendar = calendars.get(year) ?? await fetchBoeCalendar(client, year);
      calendars.set(year, calendar);
      if (!calendar.noEdition.includes(day)) throw new Error('Sin sumario ni confirmación de día sin edición para ' + day + '.');
      daily.push({ day, outcome: 'no-edition', source: calendar.source, documents: 0, candidates: [] });
    }
  }
  const top = [...candidates.values()].filter(({ priority }) => priority === 2)
    .sort((a, b) => Number(b.amendmentSignal) - Number(a.amendmentSignal) || a.day.localeCompare(b.day) || a.id.localeCompare(b.id))
    .slice(0, 6);
  const sampled: WeeklyBatch['sampled'] = [];
  const comparisons: WeeklyBatch['comparisons'] = [];
  const pendingBoe: NonNullable<WeeklyBatch['pendingBoe']> = [];
  async function compare(entry: Ranked, original: Awaited<ReturnType<Boe['original']>>) {
    const references = (await boe.analysis(entry.id)).data.previous.filter(({ id, relation }) =>
      /^BOE-A-\d{4}-\d+$/.test(id) && relation?.label !== 'CITA');
    type Amendment = (typeof references)[number];
    const selected = new Map<string, Amendment>();
    for (const reference of references) {
      if (!selected.has(reference.id)) selected.set(reference.id, reference);
    }
    let unresolved = false;
    for (const { id: previousLaw, description } of [...selected.values()].slice(0, 2)) {
      try {
        const previousCount = comparisons.length;
        const locator = /\b(?:art\.|artículo)\s+(\d+(?:bis|ter|quater)?)\b/i.exec(description ?? '')?.[1];
        const content = locator ? await boe.block(previousLaw, 'a' + locator.toLowerCase())
          .then(({ data, source }) => ({ blocks: [data.block], source })) :
          await boe.text(previousLaw).then(({ data, source }) => ({ blocks: data.blocks, source }));
        for (const block of content.blocks) {
          if (comparisons.length >= 8) return false;
          if (!/^a\d+[\w.-]{0,40}$|^(?:da|dt|df|dd)\w{1,40}$/.test(block.id)) continue;
          const pair = selectBoeVersions(block.versions, entry.id, entry.day);
          if (!pair?.before?.text.trim() || !pair.after.text.trim() || pair.before.text === pair.after.text) continue;
          comparisons.push({ id: entry.id, day: entry.day, previousLaw, block: block.id,
            previousVersion: pair.before.modifyingId, beforeSha256: hash(pair.before.text), afterSha256: hash(pair.after.text),
            original: original.source, source: content.source });
        }
        if (previousCount === comparisons.length) unresolved = true;
      } catch (error) {
        unresolved = true;
        console.warn('Consolidado pendiente ' + previousLaw + ' (' + compactError(error) + ').');
      }
    }
    return !unresolved && selected.size > 0;
  }
  for (const entry of top) {
    let reason: 'original' | 'versions' = 'original';
    try {
      const original = await boe.original(entry.day, entry.id);
      sampled.push({ id: entry.id, day: entry.day, source: original.source });
      if (!entry.amendmentSignal) continue;
      reason = 'versions';
      if (comparisons.length < 8 && await compare(entry, original)) continue;
    } catch (error) {
      console.warn('Revisión de la muestra pendiente ' + entry.id + ' (' + compactError(error) + ').');
    }
    pendingBoe.push({ id: entry.id, reason });
  }
  return { days: daily, sampled, comparisons, pendingBoe };
}

async function collectWindow(from: string, to: string) {
  const boeClient = createSourceClient({ maxRequests: 60, attempts: 2,
    cacheDirectory: sharedSourceCacheDirectory() ?? (process.env.GITHUB_ACTIONS === 'true' ? sourceCache : undefined) });
  const congressClient = createSourceClient({ maxRequests: 14, attempts: 2, cacheDirectory: sharedSourceCacheDirectory() });
  const [boe, congress] = await Promise.all([
    collectBoe(boeClient, from, to),
    collectCongress(congressClient, from, to),
  ]);
  if (process.env.OBSERVATORIO_SOURCE_CACHE === '1') console.error('SOURCE CACHE weekly', JSON.stringify({
    boe: boeClient.metrics(), congress: congressClient.metrics(),
  }));
  return { ...boe, congress, senate: { status: 'pending', entries: 0, sources: [] } as WeeklyBatch['senate'] };
}

const pending = (batch: WeeklyBatch) => hasEssentialWeeklyGap(batch);

function recoverEvidence(previous: WeeklyBatch, observed: WeeklyBatch): WeeklyBatch {
  const includes = (old: readonly string[], current: readonly string[]) => {
    const known = new Set(current);
    return old.every((key) => known.has(key));
  };
  const candidates = (batch: WeeklyBatch) => batch.days.flatMap(({ candidates }) => candidates);
  const originals = (batch: WeeklyBatch) => batch.sampled.map(({ id }) => id);
  const pairs = (batch: WeeklyBatch) => batch.comparisons.map(({ id, previousLaw, block }) => [id, previousLaw, block].join('/'));
  const editions = (batch: WeeklyBatch) => batch.days.filter(({ outcome }) => outcome === 'edition').map(({ day }) => day);
  const boe = includes(editions(previous), editions(observed)) &&
    includes(candidates(previous), candidates(observed)) && includes(originals(previous), originals(observed)) &&
    includes(pairs(previous), pairs(observed)) ? observed : previous;
  const congressSources = (batch: WeeklyBatch) => batch.congress.votes.map(({ source }) => source.url);
  const senateSources = (batch: WeeklyBatch) => batch.senate.sources.map(({ url }) => url);
  const congress = includes(congressSources(previous), congressSources(observed)) ? observed.congress : previous.congress;
  const senate = includes(senateSources(previous), senateSources(observed)) ? observed.senate : previous.senate;
  return parseWeeklyBatch({ ...observed, days: boe.days, sampled: boe.sampled, comparisons: boe.comparisons,
    pendingBoe: boe.pendingBoe, congress, senate }, observed.to, observed.from);
}

export async function acquireWeekly(options: {
  today?: string; dataRoot?: URL; workingRoot?: URL; now?: () => Date; collect?: typeof collectWindow; runId?: string;
} = {}) {
  const { dataRoot = publicData, workingRoot = workspace, now = () => new Date(), collect = collectWindow, runId = process.env.GITHUB_RUN_ID } = options;
  const today = options.today ?? madridDay(now());
  const selectionUrl = new URL('ai-selection.json', workingRoot);
  await rm(selectionUrl, { force: true });
  const index = parseWeeklyIndex(JSON.parse(await readFile(new URL(weeklyIndexPath, dataRoot), 'utf8')), 'índice semanal');
  const { status, originals, batches } = await openWeeklyState(dataRoot, index, now());
  const window = nextWindow(index.batches, today);
  const attempted = new Map(status.rechecks.map((item) => [item.end, item]));
  const utcDay = now().toISOString().slice(0, 10);
  const retry = batches.filter((batch) => {
    const attempt = attempted.get(batch.to);
    return pending(batch) && blockedRetryEligible(utcDay, attempt?.attemptedAt, attempt?.consecutiveUnresolved ?? 1);
  })
    .sort((a, b) => (attempted.get(a.to)?.attemptedAt ?? a.capturedAt ?? a.to).localeCompare(attempted.get(b.to)?.attemptedAt ?? b.capturedAt ?? b.to))[0];
  const capture = async ({ from, to }: { from: string; to: string }) => {
    const data = await collect(from, to);
    return parseWeeklyBatch({ schemaVersion: 1, from, to, ...data, capturedAt: now().toISOString() }, to, from);
  };
  // A missing daily edition prevents advancing the continuous window. The runner reports the failed day.
  const newest = window ? await capture(window) : null;
  if (newest) index.batches.push(newest.to);
  let rechecked: WeeklyBatch | null = null;
  if (retry) {
    let result: 'checked' | 'partial' | 'failed' = 'failed';
    try {
      const observed = await capture(retry);
      rechecked = recoverEvidence(retry, observed);
      result = pending(observed) || pending(rechecked) ? 'partial' : 'checked';
    }
    catch (error) { console.warn('Reintento del intervalo ' + retry.to + ' pendiente (' + compactError(error) + ').'); }
    const prior = attempted.get(retry.to);
    // New essential evidence resets the unresolved counter; a partial source is not a successful no-change audit.
    const improved = Boolean(rechecked && (rechecked.congress.votes.length > retry.congress.votes.length ||
      rechecked.sampled.length > retry.sampled.length || (retry.congress.status === 'pending' && rechecked.congress.status === 'checked') ||
      (rechecked.pendingBoe ?? []).filter(item => item.reason === 'original').length < (retry.pendingBoe ?? []).filter(item => item.reason === 'original').length));
    attempted.set(retry.to, { end: retry.to, attemptedAt: rechecked?.capturedAt ?? now().toISOString(),
      result, consecutiveUnresolved: result === 'checked' || improved ? 0 : (prior?.consecutiveUnresolved ?? 0) + 1,
      snapshotAt: rechecked?.capturedAt ?? prior?.snapshotAt ?? null });
  }
  const available = [...originals, ...batches, ...(newest ? [newest] : []), ...(rechecked ? [rechecked] : [])];
  const selections = prepareAiSelection(available, status, now());
  if (selections.length) await writeJson(dirname(fileURLToPath(selectionUrl)), 'ai-selection.json', selections, 2);
  if (!newest && !retry) return null;

  const updated = parseWeeklyStatus({ ...status, runId: runId ?? null, recordedAt: now().toISOString(), rechecks: [...attempted.values()] }, index.batches);
  if (newest) await writeWeeklyJson(dataRoot, weeklyPath(newest.to), newest);
  if (rechecked) await writeWeeklyJson(dataRoot, weeklyRecheckPath(rechecked.to), rechecked);
  await writeWeeklyJson(dataRoot, weeklyStatusPath, updated);
  if (newest || !index.status) await writeWeeklyJson(dataRoot, weeklyIndexPath, { ...index, status: 'status.json' });
  return { acquisition: newest && { from: newest.from, to: newest.to, capturedAt: newest.capturedAt,
    editions: newest.days.filter(({ outcome }) => outcome === 'edition').length,
    candidates: newest.days.reduce((total, item) => total + item.candidates.length, 0), comparisons: newest.comparisons.length,
    pendingBoe: newest.pendingBoe?.length, congress: newest.congress.status, senate: newest.senate.status },
  recheck: retry ? attempted.get(retry.to) : null, aiCandidates: selections.length };
}

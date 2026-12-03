import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, rm } from 'node:fs/promises';
import { firstWeeklyDay, nextDay, parseWeeklyBatch, parseWeeklyIndex, weeklyIndexPath, weeklyPath } from '../../shared/model/weekly.ts';
import type { WeeklyBatch } from '../../shared/model/weekly.ts';
import { fetchBoeCalendar } from '../history/calendar.ts';
import type { BoeCalendar } from '../history/calendar.ts';
import { writeJson } from '../history/checkpoints.ts';
import { days, madridDay } from '../history/period.ts';
import { select } from '../history/selection.ts';
import { selectBoeVersions } from '../legislation/boe-versions.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { createSourceClient, SourceError, type SourceClient } from '../sources/http.ts';
import { collectCongress, collectSenate } from './parliament.ts';

const publicData = new URL('../../public/data/', import.meta.url);
const workspace = new URL('../../local/weekly/', import.meta.url);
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
  async function compare(entry: Ranked, original: Awaited<ReturnType<Boe['original']>>) {
    const references = (await boe.analysis(entry.id)).data.previous.filter(({ id, relation }) =>
      /^BOE-A-\d{4}-\d+$/.test(id) && relation?.label !== 'CITA');
    type Amendment = (typeof references)[number];
    const selected = new Map<string, Amendment>();
    for (const reference of references) {
      if (!selected.has(reference.id)) selected.set(reference.id, reference);
    }
    for (const { id: previousLaw, description } of [...selected.values()].slice(0, 2)) {
      try {
        const locator = /\b(?:art\.|artículo)\s+(\d+(?:bis|ter|quater)?)\b/i.exec(description ?? '')?.[1];
        const content = locator ? await boe.block(previousLaw, 'a' + locator.toLowerCase())
          .then(({ data, source }) => ({ blocks: [data.block], source })) :
          await boe.text(previousLaw).then(({ data, source }) => ({ blocks: data.blocks, source }));
        for (const block of content.blocks) {
          if (comparisons.length >= 8) return;
          if (!/^a\d+[\w.-]{0,40}$|^(?:da|dt|df|dd)\w{1,40}$/.test(block.id)) continue;
          const pair = selectBoeVersions(block.versions, entry.id, entry.day);
          if (!pair?.before?.text.trim() || !pair.after.text.trim() || pair.before.text === pair.after.text) continue;
          comparisons.push({ id: entry.id, day: entry.day, previousLaw, block: block.id,
            previousVersion: pair.before.modifyingId, beforeSha256: hash(pair.before.text), afterSha256: hash(pair.after.text),
            original: original.source, source: content.source });
        }
      } catch (error) {
        console.warn('Consolidado pendiente ' + previousLaw + ' (' + compactError(error) + ').');
      }
    }
  }
  for (const entry of top) {
    try {
      const original = await boe.original(entry.day, entry.id);
      sampled.push({ id: entry.id, day: entry.day, source: original.source });
      if (entry.amendmentSignal && comparisons.length < 8) await compare(entry, original);
    } catch (error) {
      console.warn('Revisión de la muestra pendiente ' + entry.id + ' (' + compactError(error) + ').');
    }
  }
  return { days: daily, sampled, comparisons };
}

export async function acquireWeekly(today = madridDay(), dataRoot = publicData) {
  await rm(new URL('ai-selection.json', workspace), { force: true });
  const indexUrl = new URL(weeklyIndexPath, dataRoot);
  const index = parseWeeklyIndex(JSON.parse(await readFile(indexUrl, 'utf8')), 'índice semanal');
  const window = nextWindow(index.batches, today);
  if (!window) return null;
  const { from, to } = window;
  const [boe, congress, senate] = await Promise.all([
    collectBoe(createSourceClient({ maxRequests: 60, attempts: 2 }), from, to),
    collectCongress(createSourceClient({ maxRequests: 14, attempts: 2 }), from, to),
    collectSenate(createSourceClient({ maxRequests: 12, attempts: 2 })),
  ]);
  const batch = parseWeeklyBatch({ schemaVersion: 1, from, to, ...boe, congress, senate }, to, from);
  const directory = dirname(fileURLToPath(indexUrl));
  await writeJson(directory, to + '.json', batch, 2);
  await writeJson(directory, 'index.json', { ...index, batches: [...index.batches, to] }, 2);
  if (batch.comparisons.length) {
    const entries = batch.comparisons.map((item, index) => ({
      id: 'semanal-' + item.id.toLowerCase() + '-' + String(index + 1), publishedOn: item.day,
      modifyingId: item.id, baseId: item.previousLaw, block: item.block,
    }));
    await writeJson(fileURLToPath(workspace), 'ai-selection.json', entries, 2);
  }
  return { path: weeklyPath(to), from, to, editions: batch.days.filter(({ outcome }) => outcome === 'edition').length,
    candidates: batch.days.reduce((total, item) => total + item.candidates.length, 0), comparisons: batch.comparisons.length,
    congress: batch.congress.status, senate: batch.senate.status };
}

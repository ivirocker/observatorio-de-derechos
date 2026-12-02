import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { readBoeCalendar, yearsIn, type BoeCalendar } from './calendar.ts';
import type { HistoryPeriod } from './period.ts';
import type { BoeSummaryEntry } from '../legislation/boe-summary.ts';
import { publicSourceUrl, type SourceReference } from '../sources/http.ts';
import { count, date, object, text } from '../../shared/validation/fields.ts';

export type DayCheckpoint =
  | { schemaVersion: 1; day: string; state: 'retrieved'; source: SourceReference; entries: BoeSummaryEntry[] }
  | { schemaVersion: 1; day: string; state: 'unavailable' | 'failed'; attemptedAt: string; httpStatus: number | null };

export async function writeJson(directory: string, target: string, value: unknown, spaces?: number) {
  await mkdir(directory, { recursive: true });
  const path = join(directory, target);
  const temporary = path + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, JSON.stringify(value, null, spaces) + '\n', { encoding: 'utf8', flag: 'wx' });
    await rename(temporary, path);
  } finally {
    await unlink(temporary).catch(() => undefined);
  }
}

function time(value: unknown): string {
  const instant = text(value, 'fecha y hora del punto de control');
  if (!Number.isFinite(Date.parse(instant)) || new Date(instant).toISOString() !== instant) {
    throw new Error('Instante inválido en el punto de control.');
  }
  return instant;
}

function readEntry(value: unknown): BoeSummaryEntry {
  const entry = object(value, 'disposición del punto de control');
  const id = text(entry.id, 'identificador BOE');
  if (!/^BOE-A-\d{4}-\d+$/.test(id)) throw new Error('Identificador BOE inválido en el punto de control.');
  const original = object(entry.original, 'enlaces originales');
  const link = (entry: unknown): string | null => {
    if (entry === null) return null;
    const value = text(entry, 'enlace original BOE');
    if (!['www.boe.es', 'boe.es'].includes(publicSourceUrl(value).hostname)) throw new Error('Se esperaba un enlace del BOE.');
    return value;
  };
  return { id, title: text(entry.title, 'título oficial'), original: { html: link(original.html), xml: link(original.xml), pdf: link(original.pdf) } };
}

function parseCheckpoint(value: unknown, day: string, success: boolean): DayCheckpoint {
  const row = object(value, 'punto de control');
  if (row.schemaVersion !== 1 || date(row.day, 'día del punto de control') !== day) {
    throw new Error('Versión o fecha incorrecta en el punto de control ' + day + '.');
  }
  if (row.state === 'retrieved' && success && Array.isArray(row.entries)) {
    const record = object(row.source, 'fuente del sumario');
    const url = text(record.url, 'URL del sumario');
    const expected = 'https://www.boe.es/datosabiertos/api/boe/sumario/' + day.replaceAll('-', '');
    const sha256 = text(record.sha256, 'huella del sumario');
    if (url !== expected || !/^[a-f0-9]{64}$/.test(sha256) || record.mediaType !== 'application/json') {
      throw new Error('Referencia inválida en el punto de control ' + day + '.');
    }
    const source = { url, sha256, mediaType: record.mediaType, consultedAt: time(record.consultedAt) };
    return { schemaVersion: 1, day, state: 'retrieved', source, entries: row.entries.map(readEntry) };
  }
  if (!success && (row.state === 'unavailable' || row.state === 'failed')) {
    return { schemaVersion: 1, day, state: row.state, attemptedAt: time(row.attemptedAt),
      httpStatus: row.httpStatus === null ? null : count(row.httpStatus, 'HTTP') };
  }
  throw new Error('Estado inválido en el punto de control ' + day + '.');
}

export function checkpoints(directory: string) {
  const folder = join(directory, 'boe');
  return {
    async calendarIndex(period: HistoryPeriod) {
      const byDay = new Map<string, BoeCalendar>();
      for (const year of yearsIn(period)) {
        const calendar = await readBoeCalendar(directory, year);
        for (const day of calendar?.noEdition ?? []) {
          if (calendar && day >= period.from && day <= period.to) byDay.set(day, calendar);
        }
      }
      return byDay;
    },
    async index() {
      const files = await readdir(folder).catch((error: NodeJS.ErrnoException) => {
        if (error.code === 'ENOENT') return [];
        throw error;
      });
      const result = new Map<string, boolean>();
      for (const file of files.sort()) {
        const match = /^(\d{4}-\d{2}-\d{2})\.(ok|error)\.json$/.exec(file);
        if (!match?.[1]) continue;
        const success = match[2] === 'ok';
        if (success || !result.has(match[1])) result.set(match[1], success);
      }
      return result;
    },
    async read(day: string, success: boolean) {
      date(day, 'día del punto de control');
      const path = join(folder, day + (success ? '.ok.json' : '.error.json'));
      return parseCheckpoint(JSON.parse(await readFile(path, 'utf8')), day, success);
    },
    async save(checkpoint: DayCheckpoint) {
      const day = date(checkpoint.day, 'día del punto de control');
      const success = checkpoint.state === 'retrieved';
      parseCheckpoint(checkpoint, day, success);
      await writeJson(folder, day + (success ? '.ok.json' : '.error.json'), checkpoint);
    },
  };
}

export type Checkpoints = ReturnType<typeof checkpoints>;

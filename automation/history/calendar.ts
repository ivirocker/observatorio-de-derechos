import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { SourceClient, SourceReference } from '../sources/http.ts';
import { sourceText } from '../sources/http.ts';
import { date, list, object, text } from '../../shared/validation/fields.ts';
import { madridDay, type HistoryPeriod } from './period.ts';

const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const calendarUrl = (year: number) => 'https://www.boe.es/diario_boe/calendarios.php?a=' + year;

export type BoeCalendar = { year: number; source: SourceReference; noEdition: string[] };

export function parseCalendar(year: number, html: string, checkedOn: string): string[] {
  if (!html.includes('<title>BOE.es - Diario BOE ' + year + '</title>')) throw new Error('El calendario BOE no corresponde al año ' + year + '.');
  const tables = Array.from(html.matchAll(/<table\b[^>]*\bclass="BoeCalen"[^>]*>([\s\S]*?)<\/table>/gi));
  if (tables.length !== 12) throw new Error('El calendario anual BOE no contiene doce meses.');
  const result: string[] = [];
  for (const [index, table] of tables.entries()) {
    const month = String(index + 1).padStart(2, '0');
    const page = table[1] ?? '';
    if (!page.includes('<caption>' + months[index] + '</caption>')) throw new Error('Mes inesperado en el calendario BOE.');
    // El portal identifica explícitamente el día sin diario, aun si hubo ediciones extraordinarias en otros domingos.
    const empty = Array.from(page.matchAll(/<td\b[^>]*class="diaFES"[^>]*title="[^"]*sin diario"[^>]*>\s*(\d{1,2})\s*<\/td>/gi));
    for (const cell of empty) {
      const day = date([year, month, cell[1]?.padStart(2, '0')].join('-'), 'fecha sin edición');
      if (page.includes('/boe/dias/' + day.replaceAll('-', '/') + '/')) throw new Error('El calendario BOE contiene un día contradictorio.');
      if (day <= checkedOn) result.push(day);
    }
  }
  return [...new Set(result)].sort();
}

export async function fetchBoeCalendar(client: SourceClient, year: number): Promise<BoeCalendar> {
  const item = await client.get(calendarUrl(year), { accept: 'text/html', maxBytes: 300_000 });
  return { year, source: item.source, noEdition: parseCalendar(year, sourceText(item.bytes), madridDay(new Date(item.source.consultedAt))) };
}

export async function readBoeCalendar(directory: string, year: number): Promise<BoeCalendar | null> {
  try {
    const saved = object(JSON.parse(await readFile(join(directory, 'calendar-' + year + '.json'), 'utf8')), 'calendario BOE');
    const source = object(saved.source, 'fuente del calendario BOE');
    const sha256 = text(source.sha256, 'huella SHA-256');
    const consultedAt = text(source.consultedAt, 'consulta del calendario');
    if (saved.year !== year || source.url !== calendarUrl(year) || source.mediaType !== 'text/html' ||
        !/^[a-f0-9]{64}$/.test(sha256) || !Number.isFinite(Date.parse(consultedAt))) {
      throw new Error('Referencia inválida en el calendario BOE de ' + year + '.');
    }
    const cut = madridDay(new Date(consultedAt));
    const noEdition = list(saved.noEdition, 'días sin edición').map((raw) => {
      const day = date(raw, 'día sin edición');
      if (!day.startsWith(year + '-') || day > cut) throw new Error('Fecha fuera del calendario BOE.');
      return day;
    });
    return { year, source: { url: source.url, mediaType: source.mediaType, consultedAt, sha256 }, noEdition };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw error;
  }
}

export function yearsIn(period: HistoryPeriod) {
  const first = Number(period.from.slice(0, 4));
  return Array.from({ length: Number(period.to.slice(0, 4)) - first + 1 }, (_, index) => first + index);
}

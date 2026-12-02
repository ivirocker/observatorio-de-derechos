import { SCOPE_START } from '../../shared/model/dataset.ts';
import { date } from '../../shared/validation/fields.ts';

export function madridDay(instant = new Date()): string {
  const format = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' });
  return date(format.format(instant), 'día en Madrid');
}

export function* days(from: string, to: string) {
  const current = new Date(from + 'T00:00:00Z');
  for (let iso = from; iso <= to; iso = current.toISOString().slice(0, 10)) {
    yield iso;
    current.setUTCDate(current.getUTCDate() + 1);
  }
}

export function historyPeriod(from: string, to: string, today = madridDay()) {
  date(from, 'inicio del periodo');
  date(to, 'fin del periodo');
  if (from < SCOPE_START || from > to || to > today) {
    throw new Error('El periodo debe estar ordenado y quedar entre ' + SCOPE_START + ' y ' + today + '.');
  }
  return { from, to };
}

export type HistoryPeriod = ReturnType<typeof historyPeriod>;

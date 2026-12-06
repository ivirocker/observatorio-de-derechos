import { acquisitionRetryEligible, recentAcquisitionDay } from '../../shared/model/ficha-policy.ts';
import { createBoeConnector } from '../sources/boe.ts';
import { SourceError, type SourceClient, type SourceReference } from '../sources/http.ts';
import { nextDay } from '../../shared/model/weekly.ts';
import { fetchBoeCalendar, type BoeCalendar } from './calendar.ts';
import { days } from './period.ts';
import { select } from './selection.ts';

export type BoeCandidate = { id: string; day: string; rank: number; amendment: boolean };
type TailDay =
  | { state: 'retrieved'; source: SourceReference; candidates: BoeCandidate[] }
  | { state: 'not-published'; source: SourceReference }
  | { state: 'failed'; error: string; attempts: number; attemptedOn: string };
export type BoeTail = Record<string, TailDay>;

export async function extendBoeTail(client: SourceClient, tail: BoeTail, archivedThrough: string, today: string, budget: number) {
  // El lote de madrugada solo comprueba jornadas completas.
  const through = new Date(Date.parse(today) - 86_400_000).toISOString().slice(0, 10);
  const pending = [...days(nextDay(archivedThrough), through)].flatMap((day) => {
    const saved = tail[day];
    if (!saved) return [{ day, attempts: 0 }];
    return saved.state === 'failed' && acquisitionRetryEligible(today,saved.attemptedOn,saved.attempts,recentAcquisitionDay(today,day)) ? [{ day, attempts: saved.attempts }] : [];
  }).sort((a, b) => a.attempts - b.attempts || a.day.localeCompare(b.day));
  const latestYear = pending[0]?.day.slice(0, 4);
  if (!latestYear || budget < 2) return 0;
  const boe = createBoeConnector(client);
  let calendar: BoeCalendar | undefined;
  // El gasto máximo incluye una consulta al calendario del año del lote.
  // Una ausencia del sumario solo se cierra con evidencia documental.
  try { calendar = await fetchBoeCalendar(client, Number(latestYear)); } catch { /* Se prueban los sumarios igualmente. */ }
  let spent = 1;
  const noEdition = new Set(calendar?.noEdition ?? []);
  for (const { day, attempts } of pending.filter(({ day }) => day.startsWith(latestYear + '-'))) {
    if (calendar && noEdition.has(day)) {
      tail[day] = { state: 'not-published', source: calendar.source };
      continue;
    }
    if (spent >= budget) continue;
    spent += 1;
    try {
      const { source, data } = await boe.summary(day);
      const candidates = data.map((entry) => select(entry)).filter(({ priority }) => priority > 0)
        .map(({ id, priority, amendmentSignal }) => ({ id, day, rank: priority, amendment: amendmentSignal }));
      tail[day] = { state: 'retrieved', source, candidates };
    } catch (error) {
      const reason = error instanceof SourceError ? error.category + (error.status ? '-' + error.status : '') : 'format';
      tail[day] = { state: 'failed', attempts: attempts + 1, attemptedOn: today, error: reason };
    }
  }
  return spent;
}

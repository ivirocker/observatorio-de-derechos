import { fileURLToPath } from 'node:url';
import { reportHistory } from './acquisition.ts';
import { yearsIn } from './calendar.ts';
import { writeJson, type Checkpoints } from './checkpoints.ts';
import type { HistoryPeriod } from './period.ts';

const destination = fileURLToPath(new URL('../../data/history/', import.meta.url));

export async function archiveInventory(store: Checkpoints, period: HistoryPeriod) {
  const result = [];
  for (const year of yearsIn(period)) {
    const report = await reportHistory(store, {
      from: year + '-01-01' < period.from ? period.from : year + '-01-01',
      to: year + '-12-31' > period.to ? period.to : year + '-12-31',
    }, { maxCandidates: Number.MAX_SAFE_INTEGER });
    const { sources, calendarSources, spans, period: range, uniqueDocuments, matchingCandidates, conflictingIds, totals } = report;
    if (totals.failed || totals.unavailable || totals.unreviewed || conflictingIds.length) {
      throw new Error('El inventario tiene fechas o referencias pendientes en ' + year + '.');
    }
    // Archive only official identifiers and provenance. Source titles may contain names.
    const candidates = report.candidates.map(({ day, id, categories, priority, amendmentSignal }) =>
      [day, id, categories, priority, amendmentSignal] as const);
    await writeJson(destination, year + '.json', { schemaVersion: 1, period: range, totals, uniqueDocuments, matchingCandidates,
      spans, sources, calendarSources, columns: ['day', 'id', 'categories', 'priority', 'amendmentSignal'], candidates });
    result.push({ year, uniqueDocuments, matchingCandidates, days: totals.retrieved + totals['not-published'] });
  }
  return result;
}

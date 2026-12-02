import type { DataHistory, OfficialEvidence } from '../../shared/model/dataset.ts';
import type { reportHistory } from './acquisition.ts';
import { yearsIn } from './calendar.ts';
import { days, madridDay } from './period.ts';

type Report = Awaited<ReturnType<typeof reportHistory>>;
type Indicator = DataHistory['coverage'][number];
type Counts = Report['totals'];

function blankCounts(): Counts {
  return { retrieved: 0, 'not-published': 0, unavailable: 0, failed: 0, unreviewed: 0 };
}

function totalsText(count: Counts): string {
  const size = Object.values(count).reduce((sum, days) => sum + days, 0);
  return 'Sumarios recuperados: ' + count.retrieved + ' de ' + size + ' días del periodo. ' +
    count['not-published'] + ' días sin diario según el calendario oficial, ' + count.unavailable +
    ' respuestas HTTP 404 por aclarar, ' + count.failed + ' fallos y ' + count.unreviewed + ' días sin consulta.';
}

export function boeCoverage(
  report: Report, updateId: string, reviewedOn: string,
  included: { id: string; publishedOn: string; categoryId?: string }[],
  categoryIds: readonly string[] = [],
) {
  const evidence: OfficialEvidence[] = report.sources.map(({ day, source }) => ({
    id: 'boe-adquisicion-' + day, institution: 'boe', kind: 'official-register',
    documentRef: 'BOE-SUMARIO-' + day, title: 'Sumario del BOE del ' + day,
    url: source.url, locator: 'Inventario de referencias BOE-A del sumario',
    documentDate: day, consultedOn: madridDay(new Date(source.consultedAt)),
  }));
  const countsByYear = new Map<number, Counts>();
  const proofIdsByYear = new Map<number, string[]>();
  for (const { documentDate, id } of evidence) {
    const year = Number(documentDate?.slice(0, 4));
    const proofs = proofIdsByYear.get(year) ?? [];
    proofs.push(id);
    proofIdsByYear.set(year, proofs);
  }
  for (const { year, source } of report.calendarSources) {
    const id = 'boe-calendario-' + year;
    evidence.push({
      id, institution: 'boe', kind: 'official-register', documentRef: 'BOE-CALENDARIO-' + year,
      title: 'Calendario anual del BOE de ' + year, url: source.url,
      locator: 'Fechas expresamente marcadas como días sin diario', documentDate: null,
      consultedOn: madridDay(new Date(source.consultedAt)),
    });
    proofIdsByYear.set(year, [id, ...(proofIdsByYear.get(year) ?? [])]);
  }
  for (const span of report.spans) {
    for (const day of days(span.from, span.to)) {
      const year = Number(day.slice(0, 4));
      const count = countsByYear.get(year) ?? blankCounts();
      count[span.state] += 1;
      countsByYear.set(year, count);
    }
  }

  const retrieved = new Set(report.sources.map(({ day }) => day));
  function indicator(
    id: string, start: string, end: string, proofIds: string[], note: string, status?: 'failed', categoryId: string | null = null,
  ): Indicator {
    const includedChangeIds = included.filter(({ publishedOn, categoryId: theme }) => publishedOn >= start && publishedOn <= end && retrieved.has(publishedOn) &&
      (categoryId === null || categoryId === theme))
      .map(({ id }) => id);
    return {
      id, updateId, institution: 'boe', categoryId, periodStart: start, periodEnd: end,
      status: proofIds.length ? 'partial' : status ?? 'unreviewed',
      includedChangeIds, expectedCount: null, note,
      verification: proofIds.length ? { status: 'verified', reviewedOn, evidenceIds: proofIds }
        : { status: 'pending', reviewedOn, reason: note, evidenceIds: [] },
    };
  }
  const { from, to } = report.period;
  const summary = indicator('resumen-rastreo-boe-' + from + '-' + to, from, to, evidence.map(({ id }) => id),
    totalsText(report.totals) + ' ' + report.uniqueDocuments + ' referencias BOE-A distintas para cribado. ' +
    (report.conflictingIds.length ? report.conflictingIds.length + ' referencias en conflicto pendientes de cotejo. ' : '') +
    ' El número total de cambios de derechos se desconoce.');
  const result = [summary];
  const ranges = new Set([from + '/' + to]);

  for (const span of report.spans) {
    if (span.state === 'retrieved' || span.state === 'not-published') continue;
    const note = {
      unavailable: 'El servicio devolvió HTTP 404. Queda por comprobar si se publicó diario.',
      failed: 'Queda pendiente reintentar o comprobar esta consulta por una vía oficial.',
      unreviewed: span.days + ' días aún sin consulta registrada.',
    }[span.state];
    const range = span.from + '/' + span.to;
    if (ranges.has(range)) continue;
    ranges.add(range);
    result.push(indicator('rastreo-boe-hueco-' + span.from + '-' + span.to, span.from, span.to, [], note,
      span.state === 'failed' ? 'failed' : undefined));
  }
  for (const year of yearsIn(report.period)) {
    const start = from.startsWith(year + '-') ? from : year + '-01-01';
    const end = to.startsWith(year + '-') ? to : year + '-12-31';
    if (ranges.has(start + '/' + end)) continue;
    result.push(indicator('rastreo-boe-anual-' + year, start, end, proofIdsByYear.get(year) ?? [],
      totalsText(countsByYear.get(year) ?? blankCounts())));
  }
  const categoryProofs = [...proofIdsByYear.values()].flatMap((ids) => ids.slice(0, 1));
  for (const { id, candidates } of report.byCategory) {
    if (!categoryIds.includes(id)) continue;
    result.push(indicator('rastreo-boe-categoria-' + id, from, to, categoryProofs,
      candidates + ' referencias candidatas por título. Una referencia puede coincidir con varias materias. La revisión jurídica sigue abierta.',
      undefined, id));
  }
  return { evidence, coverage: result };
}

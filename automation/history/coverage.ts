import type { DataHistory, OfficialEvidence } from '../../shared/model/dataset.ts';
import type { reportHistory } from './acquisition.ts';
import { madridDay } from './period.ts';

type Report = Awaited<ReturnType<typeof reportHistory>>;
type Indicator = DataHistory['coverage'][number];

export function boeCoverage(
  report: Report, updateId: string, reviewedOn: string, included: { id: string; publishedOn: string }[],
) {
  const evidence: OfficialEvidence[] = report.sources.map(({ day, source }) => ({
    id: 'boe-adquisicion-' + day, institution: 'boe', kind: 'official-register',
    documentRef: 'BOE-SUMARIO-' + day, title: 'Sumario del BOE del ' + day,
    url: source.url, locator: 'Inventario de referencias BOE-A del sumario',
    documentDate: day, consultedOn: madridDay(new Date(source.consultedAt)),
  }));
  const proofIds = new Map(evidence.map(({ documentDate, id }) => [documentDate, id]));
  const count = report.totals;
  const coverage: Indicator[] = report.spans.map((span) => {
    const checked = span.state === 'retrieved';
    const note = {
      retrieved: span.days + ' sumarios recuperados. Sigue pendiente la revisión jurídica de las disposiciones candidatas.',
      unavailable: span.days + ' consultas devolvieron HTTP 404. Queda por comprobar si se publicó diario.',
      failed: 'Queda pendiente reintentar o comprobar esta consulta por una vía oficial.',
      unreviewed: span.days + ' días aún sin consulta registrada.',
    }[span.state];
    const evidenceIds = report.sources.filter(({ day }) => day >= span.from && day <= span.to)
      .flatMap(({ day }) => proofIds.get(day) ?? []);
    return {
      id: 'rastreo-boe-' + span.from + '-' + span.to, updateId, institution: 'boe', categoryId: null,
      periodStart: span.from, periodEnd: span.to,
      status: checked ? 'partial' : span.state === 'failed' ? 'failed' : 'unreviewed',
      includedChangeIds: checked ? included.filter(({ publishedOn }) => publishedOn >= span.from && publishedOn <= span.to).map(({ id }) => id) : [],
      expectedCount: null, note,
      verification: checked ? { status: 'verified', reviewedOn, evidenceIds }
        : { status: 'pending', reviewedOn, reason: note, evidenceIds: [] },
    };
  });
  const days = count.retrieved + count.unavailable + count.failed + count.unreviewed;
  const summary: Indicator = {
    id: 'resumen-rastreo-boe-' + report.period.from + '-' + report.period.to,
    updateId, institution: 'boe', categoryId: null,
    periodStart: report.period.from, periodEnd: report.period.to,
    status: evidence.length ? 'partial' : 'unreviewed',
    includedChangeIds: [...new Set(coverage.flatMap(({ includedChangeIds }) => includedChangeIds))],
    expectedCount: null,
    note: 'Sumarios recuperados: ' + count.retrieved + ' de ' + days + ' días. ' + count.unavailable + ' fechas con HTTP 404, ' +
      count.failed + ' fallos y ' + count.unreviewed + ' días sin consulta. ' + report.uniqueDocuments +
      ' referencias BOE-A distintas para cribado. ' + (report.conflictingIds.length ? report.conflictingIds.length + ' referencias en conflicto pendientes de cotejo. ' : '') + 'El número total de cambios de derechos se desconoce.',
    verification: evidence.length ? { status: 'verified', reviewedOn, evidenceIds: evidence.map(({ id }) => id) }
      : { status: 'pending', reviewedOn, reason: 'Sin sumarios recuperados.', evidenceIds: [] },
  };
  return {
    evidence,
    // Si todo el intervalo es una sola franja, el resumen ocupa la identidad del intervalo.
    coverage: [summary, ...(coverage.length > 1 ? coverage : [])],
  };
}

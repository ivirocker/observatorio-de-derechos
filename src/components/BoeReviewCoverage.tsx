import { useEffect, useState } from 'react';
import { boeReviewCoveragePath, parseBoeReviewCoverage, type BoeReviewCoverage as Coverage } from '../../shared/data/parliamentary.ts';
import { readPublicSupplement } from '../data/public-supplement';
import { formatDate, formatNumber } from '../design-system/format';

export function BoeReviewCoverage() {
  const [coverage, setCoverage] = useState<Coverage | null>();
  useEffect(() => {
    const controller = new AbortController();
    void readPublicSupplement(boeReviewCoveragePath, controller.signal).then(parseBoeReviewCoverage)
      .then((report) => { if (!controller.signal.aborted) setCoverage(report); })
      .catch(() => { if (!controller.signal.aborted) setCoverage(null); });
    return () => controller.abort();
  }, []);
  return <section className="document-section">
    <h2>Cobertura histórica del BOE</h2>
    <p>Los sumarios y los días sin edición proceden del inventario histórico. Los metadatos y relaciones normativas aún requieren cotejo jurídico.</p>
    {coverage ? <>
      <p>Último intento de cribado · <time dateTime={coverage.lastAttempt}>{formatDate(coverage.lastAttempt)}</time></p>
      {coverage.latestResolved && <p>Fecha documental más reciente acreditada ·{' '}
        <time dateTime={coverage.latestResolved}>{formatDate(coverage.latestResolved)}</time>
      </p>}
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Adquisición y cribado del BOE">
        <table className="data-table">
          <caption>Adquisición y cribado por año</caption>
          <thead><tr><th scope="col">Año</th><th scope="col">Sumarios</th><th scope="col">Días sin edición</th>
            <th scope="col">Normas candidatas</th><th scope="col">Metadatos obtenidos</th>
            <th scope="col">Relaciones obtenidas</th><th scope="col">Errores de cribado</th><th scope="col">Errores de adquisición</th></tr></thead>
          <tbody>{coverage.years.map((row) => <tr key={row.year}>
            <th scope="row">{row.year}</th>
            {[row.acquired, row.noEdition, row.candidates, row.metadata, row.analyses, row.errors].map((total, index) =>
              <td key={index}>{formatNumber(total)}</td>)}
            <td>{row.acquisitionErrors === undefined ? 'Sin dato' : formatNumber(row.acquisitionErrors)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </> : <p role="status">{coverage === undefined ? 'Consultando el registro del BOE…' : 'Registro de cribado no disponible en esta conexión.'}</p>}
  </section>;
}

import { useEffect, useState } from 'react';
import { parliamentaryCoveragePath, parseParliamentaryCoverage, type ParliamentaryCoverage as Coverage } from '../../shared/data/parliamentary.ts';
import { readPublicSupplement } from '../data/public-supplement';
import { chamberLabel, useParliamentaryCut } from '../data/parliamentary';
import { formatDate, formatNumber } from '../design-system/format';

export function ParliamentaryCoverage() {
  const parliament = useParliamentaryCut();
  const [coverage, setCoverage] = useState<Coverage | null>();
  useEffect(() => {
    const controller = new AbortController();
    void readPublicSupplement(parliamentaryCoveragePath, controller.signal).then(parseParliamentaryCoverage)
      .then((report) => { if (!controller.signal.aborted) setCoverage(report); })
      .catch(() => { if (!controller.signal.aborted) setCoverage(null); });
    return () => controller.abort();
  }, []);
  return <section className="document-section" aria-labelledby="parliament-coverage">
    <h2 id="parliament-coverage">Reconstrucción parlamentaria desde 2020</h2>
    <p>Cobertura parcial. La adquisición documental y la revisión jurídica se contabilizan por separado.</p>
    {coverage ? <>
      <p>Último intento de adquisición · <time dateTime={coverage.lastAttempt}>{formatDate(coverage.lastAttempt)}</time></p>
      {coverage.lastSuccess && <p>Última consulta con datos · <time dateTime={coverage.lastSuccess}>{formatDate(coverage.lastSuccess)}</time></p>}
      <dl className="record-metadata">
        <div><dt>Iniciativas localizadas en exportaciones del Congreso</dt><dd>{formatNumber(coverage.congressInitiativesLocated)}</dd></div>
        <div><dt>Fechas de sesión del Congreso localizadas</dt><dd>{formatNumber(coverage.sessionsLocated)}</dd></div>
        <div><dt>Fechas de sesión del Congreso procesadas</dt><dd>{formatNumber(coverage.sessionsProcessed)}</dd></div>
        <div><dt>Expedientes con índice del Senado localizados</dt><dd>{formatNumber(coverage.dossiersLocated)}</dd></div>
        <div><dt>Índices del Senado procesados</dt><dd>{formatNumber(coverage.dossiersProcessed)}</dd></div>
        <div><dt>Trabajos de adquisición pendientes</dt><dd>{formatNumber(coverage.pending)}</dd></div>
      </dl>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Adquisición parlamentaria por cámara y año">
        <table className="data-table">
          <caption>Adquisición documental por cámara y año</caption>
          <thead><tr><th scope="col">Cámara</th><th scope="col">Año</th><th scope="col">Votaciones localizadas</th>
            <th scope="col">Resultados recuperados</th><th scope="col">Errores pendientes</th></tr></thead>
          <tbody>{coverage.breakdown.map((row) => <tr key={row.chamber + '/' + row.year}>
            <th scope="row">{chamberLabel[row.chamber]}</th><td>{row.year ?? 'Sin año asignado'}</td>
            <td>{formatNumber(row.located)}</td><td>{formatNumber(row.processed)}</td><td>{formatNumber(row.errors)}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </> : <p role="status">{coverage === undefined ? 'Consultando el registro de adquisición…' : 'Registro de adquisición no disponible en esta conexión.'}</p>}
    {parliament.data && <p>Publicación editorial del {formatDate(parliament.data.reviewedOn)} · {formatNumber(parliament.data.initiatives.length)} iniciativas y {formatNumber(parliament.data.votes.length)} votaciones verificadas en el corte independiente.</p>}
  </section>;
}

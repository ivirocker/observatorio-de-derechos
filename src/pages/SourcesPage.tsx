import type { Catalog } from '../../shared/model/catalog.ts';
import { EditorialHistory } from '../components/EditorialHistory';
import { PageIntro } from '../components/Interface';
import { ParliamentaryCoverage } from '../components/ParliamentaryCoverage';
import { BoeReviewCoverage } from '../components/BoeReviewCoverage';
import { impactLabel } from '../design-system/impact-label';
import { uniqueVotes } from '../data/views';
import { formatDate, formatNumber } from '../design-system/format';
import { paths } from '../navigation/routes';

const institutions = [
  { label: 'Boletín Oficial del Estado', url: 'https://www.boe.es/datosabiertos/api/api.php', use: 'Publicación original, sumarios y redacciones consolidadas.' },
  { label: 'Congreso de los Diputados', url: 'https://www.congreso.es/es/datos-abiertos', use: 'Expedientes, votaciones, boletines y diarios de sesiones.' },
  { label: 'Senado de España', url: 'https://www.senado.es/web/relacionesciudadanos/datosabiertos/catalogodatos/votaciones/index.html', use: 'Índices por iniciativa, actas y diarios de sesiones.' },
  { label: 'Diarios oficiales autonómicos', url: 'https://www.boe.es/legislacion/otros_diarios_oficiales.php', use: 'Publicación original de las normas de ámbito autonómico.' },
];
const states = { reviewed: 'Revisión completada', partial: 'Parcial', unreviewed: 'Pendiente', failed: 'Consulta fallida' };

export function SourcesPage({ catalog }: { catalog: Catalog }) {
  const { manifest, coverage = [] } = catalog;
  const data = import.meta.env.BASE_URL + 'data/';
  const { changes } = catalog.release;
  const documentedVotes = uniqueVotes(changes);
  const pendingImpact = changes.filter((change) => impactLabel(change) === 'Pendiente de evaluación').length;
  const incompleteCoverage = coverage.filter((entry) => entry.status !== 'reviewed').length;
  return (
    <section className="shell page content-section">
      <PageIntro title="Fuentes y transparencia" description="Consulta de dónde procede la información y qué parte del histórico se ha revisado.">
        <a className="text-link" href={paths.methodology}>Cómo se verifican las fichas</a>
      </PageIntro>
      <div className="transparency-layout">
        <section aria-labelledby="source-index">
          <h2 id="source-index">Fuentes oficiales</h2>
          <ul className="source-directory">{institutions.map(({ label, url, use }) =>
            <li key={label}><h3><a href={url}>{label}</a></h3><p>{use}</p></li>,
          )}</ul>
        </section>
        <aside className="evidence-aside" aria-label="Versión del catálogo">
          <h2>Corte de datos</h2>
          <dl>
            <div><dt>Versión</dt><dd>{manifest.dataVersion}</dd></div>
            <div><dt>Revisado el</dt><dd><time dateTime={manifest.reviewedOn}>{formatDate(manifest.reviewedOn)}</time></dd></div>
            <div><dt>Fichas verificadas</dt><dd>{formatNumber(catalog.release.changes.length)}</dd></div>
          </dl>
          <a href={data + 'manifest.json'}>Ver el manifiesto JSON</a>
          {manifest.schemaVersion === 2 && <a href={data + 'releases/' + manifest.dataVersion + '/history.json'}>Ver el historial JSON de este corte</a>}
        </aside>
      </div>
      <section className="document-section" aria-labelledby="reliability-heading">
        <h2 id="reliability-heading">Fiabilidad del corte</h2>
        <dl className="home-metrics dashboard-metrics">
          <div><dt>Fichas verificadas documentalmente</dt><dd>{formatNumber(changes.length)}</dd></div>
          <div><dt>Fichas con impacto pendiente</dt><dd>{formatNumber(pendingImpact)}</dd></div>
          <div><dt>Votaciones verificadas</dt><dd>{formatNumber(documentedVotes.length)}</dd></div>
          <div><dt>Indicadores sin revisión completa</dt><dd>{formatNumber(incompleteCoverage)} de {formatNumber(coverage.length)}</dd></div>
        </dl>
        <p>Son recuentos del corte. Los indicadores de distintas fuentes y periodos pueden solaparse.</p>
      </section>
      <section className="document-section" aria-labelledby="transparency-coverage">
        <h2 id="transparency-coverage">Cobertura declarada</h2>
        {coverage.length > 0 ? <div className="table-scroll" role="region" aria-label="Cobertura por fuente y periodo" tabIndex={0}>
          <table className="data-table coverage-table" role="table">
            <caption className="visually-hidden">Indicadores de cobertura del corte actual</caption>
            <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Fuente y tema</th><th scope="col" role="columnheader">Periodo</th><th scope="col" role="columnheader">Verificación y alcance</th></tr></thead>
            <tbody role="rowgroup">{coverage.map((entry) => (
              <tr key={entry.id} role="row">
                <th scope="row" role="rowheader">{entry.institution}{entry.category && <span>{entry.category}</span>}</th>
                <td role="cell"><time dateTime={entry.periodStart}>{formatDate(entry.periodStart)}</time> a <time dateTime={entry.periodEnd}>{formatDate(entry.periodEnd)}</time></td>
                <td role="cell"><strong>{states[entry.status]}</strong><p>{entry.note}</p>
                  <p>{entry.verification && <>Evidencia {entry.verification.toLocaleLowerCase('es')}. </>}
                    {formatNumber(entry.includedCount)} {entry.includedCount === 1 ? 'ficha incluida' : 'fichas incluidas'}
                    {entry.expectedCount == null ? '.' : ' de ' + formatNumber(entry.expectedCount) + '.'}</p>
                  {entry.source && <a href={entry.source.url}>Ver fuente oficial <span className="visually-hidden">{entry.source.title}</span></a>}
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <p>El corte no dispone de indicadores detallados por fuente.</p>}
      </section>
      <BoeReviewCoverage />
      <ParliamentaryCoverage />
      <section className="document-section" aria-labelledby="transparency-history">
        <h2 id="transparency-history">Actualizaciones y correcciones</h2>
        <EditorialHistory catalog={catalog} />
        {manifest.schemaVersion === 2 && manifest.previousDataVersion &&
          <a href={data + 'releases/' + manifest.previousDataVersion + '/manifest.json'}>Consultar el manifiesto del corte anterior</a>}
      </section>
    </section>
  );
}

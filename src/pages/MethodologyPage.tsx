import type { Catalog } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';

const statusLabels = {
  reviewed: 'Revisión completada', partial: 'Cobertura parcial', unreviewed: 'Pendiente', failed: 'Consulta fallida',
};

export function MethodologyPage({ catalog }: { catalog: Catalog }) {
  const { manifest, coverage = [] } = catalog;
  const aggregate = coverage.find(({ category, institution, periodStart, periodEnd }) =>
    category === null && institution === 'BOE' && periodStart === manifest.scopeStart && periodEnd === manifest.reviewedOn);
  return (
    <section className="shell content-section page">
      <div className="prose">
        <h1>Metodología</h1>
        <h2>Cobertura histórica</h2>
        <p>La reconstrucción abarca desde el <time dateTime={manifest.scopeStart}>{formatDate(manifest.scopeStart)}</time>.
          El corte <strong>{manifest.dataVersion}</strong> se revisó el <time dateTime={manifest.reviewedOn}>{formatDate(manifest.reviewedOn)}</time>.</p>
        {aggregate && <p>{aggregate.note}</p>}
        <p>Consultar un sumario permite localizar candidatos. Confirmar un cambio de derechos requiere cotejar los textos, su vigencia y las votaciones que correspondan.</p>
        {coverage.length > 0 && (
          <details>
            <summary>Ver periodos, categorías y fuentes</summary>
            <ul>
              {coverage.filter((entry) => entry !== aggregate).map((entry) => (
                <li key={entry.id}>
                  <strong>{entry.institution}{entry.category ? ' · ' + entry.category : ''}</strong>
                  {' · '}{formatDate(entry.periodStart)}
                  {entry.periodStart === entry.periodEnd ? '' : ' a ' + formatDate(entry.periodEnd)}
                  {' · '}{statusLabels[entry.status]}. {entry.note}
                  {' '}{entry.includedCount} {entry.includedCount === 1 ? 'ficha incluida' : 'fichas incluidas'}.
                  {entry.source && <> <a href={entry.source.url}>Fuente oficial</a></>}
                </li>
              ))}
            </ul>
          </details>
        )}
        <h2>Documentación de los cambios</h2>
        <p>Cada ficha distingue la aprobación, la publicación y la entrada en vigor. Las votaciones conservan su propia fecha, cámara y acta. La comparación cita la redacción anterior y la modificadora.</p>
        <h2>Evaluación del impacto</h2>
        <p>La verificación documental acredita hechos y referencias. La clasificación como ganancia, pérdida o cambio mixto requiere acreditar sus efectos. La ficha identifica los casos pendientes de evaluación.</p>
        <a className="button" href={paths.catalog}>Ver fichas y fuentes</a>
      </div>
    </section>
  );
}

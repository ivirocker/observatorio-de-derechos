import type { Catalog } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';
import { PageIntro } from '../components/Interface';

const statusLabels = {
  reviewed: 'Revisión completada', partial: 'Cobertura parcial', unreviewed: 'Pendiente', failed: 'Consulta fallida',
};

export function MethodologyPage({ catalog }: { catalog: Catalog }) {
  const { manifest, coverage = [] } = catalog;
  const aggregate = coverage.filter(({ category, institution, periodStart }) =>
    category === null && institution === 'BOE' && periodStart === manifest.scopeStart)
    .sort((a, b) => b.periodEnd.localeCompare(a.periodEnd))[0];
  return (
    <section className="shell content-section page">
      <PageIntro title="Metodología" description="Cómo se documentan los cambios, sus efectos y las actuaciones de cada institución.">
        <div className="actions">
          <a className="text-link" href={paths.sources}>Fuentes y transparencia</a>
          <a className="text-link" href={paths.feedback}>Comunicar un posible error</a>
        </div>
      </PageIntro>
      <div className="prose">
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
        <p>La ficha compara el precepto anterior y el posterior para cada colectivo. Según el caso se examinan duración de permisos, requisitos de acceso, cuantías, plazos, cobertura, beneficiarios, obligaciones, restricciones, excepciones, garantías y protección jurídica.</p>
        <p>Las cuantías y los plazos se comparan cuando tienen la misma unidad y base. Para una obligación, garantía o excepción se comprueba si existe en cada redacción y qué supone para ese colectivo. Los casos que requieren interpretación muestran una valoración jurídica con su justificación y las fuentes de ambos lados.</p>
        <ul>
          <li><strong>Ganancia.</strong> Se acredita una ampliación de derechos o una reducción de cargas.</li>
          <li><strong>Pérdida.</strong> Se acredita una restricción de derechos o una carga añadida.</li>
          <li><strong>Mixto.</strong> Se acreditan efectos en ambas direcciones, que pueden corresponder a colectivos distintos.</li>
          <li><strong>Pendiente de evaluación.</strong> La evidencia disponible no permite concluir la dirección del efecto, hay comparaciones incompatibles o falta revisar parte del ámbito.</li>
        </ul>
        <p>La etiqueta resume los efectos documentados. No se asignan puntos ni se compensan efectos entre colectivos. La inteligencia artificial puede proponer observaciones para revisión editorial. La ficha publica la comparación validada y sus referencias oficiales.</p>
        <h2>Actuaciones de las instituciones</h2>
        <p>La iniciativa identifica quién presentó el texto. La aprobación identifica el órgano y su decisión. El apoyo parlamentario se documenta con cada votación, su fase y sus recuentos. La ejecución requiere un acto posterior documentado. La atribución a un grupo se limita al papel que acredita la fuente.</p>
        <a className="button" href={paths.catalog}>Ver fichas y fuentes</a>
      </div>
    </section>
  );
}

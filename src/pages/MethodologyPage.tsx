import { PublicSourceLink } from '../components/EvidenceLink';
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
        <p>La reconstrucción toma como inicio el <time dateTime={manifest.scopeStart}>{formatDate(manifest.scopeStart)}</time>.
          El corte <strong>{manifest.dataVersion}</strong> se revisó el <time dateTime={manifest.reviewedOn}>{formatDate(manifest.reviewedOn)}</time>.</p>
        {aggregate && <p>{aggregate.note}</p>}
        <p>Se rastrean sumarios del BOE con criterios temáticos, tipo de disposición y señales de modificación. La inclusión de una ficha requiere cotejar las redacciones y su ámbito con fuentes oficiales. La selección técnica prescinde de afiliaciones y resultados de voto.</p>
        <p>Las fichas forman una muestra editorial. Hay materias, administraciones y expedientes pendientes de revisión. Los recuentos describen lo que se ha revisado y documentado en cada fuente. El número total de cambios de derechos de un periodo sigue siendo desconocido.</p>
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
                  {entry.source && <> <PublicSourceLink url={entry.source.url}>Fuente oficial</PublicSourceLink></>}
                </li>
              ))}
            </ul>
          </details>
        )}
        <h2>Verificación documental</h2>
        <p>Los hechos de cada ficha se apoyan en documentos oficiales. Se registran por separado la aprobación, la publicación, la entrada en vigor y la derogación cuando consta. La vigencia indica el estado acreditado para la norma en su fecha de revisión. La comparación cita las redacciones del cambio histórico y la parte concreta que afecta.</p>
        <p>El radar separa propuestas y normas publicadas. Distingue la vigencia acreditada de los demás estados y mantiene visibles los expedientes caducados, con la última fase y la causa documentadas.</p>
        <h2>Evaluación del impacto</h2>
        <p>La ficha compara el precepto anterior y el posterior para cada colectivo. Según el caso se examinan duración de permisos, requisitos de acceso, cuantías, plazos, cobertura, beneficiarios, obligaciones, restricciones, excepciones, garantías y protección jurídica.</p>
        <p>Las cuantías y los plazos se comparan cuando tienen la misma unidad y base. Para una obligación, garantía o excepción se comprueba si existe en cada redacción y qué supone para ese colectivo. Los casos que requieren interpretación muestran una valoración jurídica con su justificación y las fuentes de ambos lados.</p>
        <ul>
          <li><strong>Ganancia.</strong> Se acredita una ampliación de derechos o una reducción de cargas.</li>
          <li><strong>Pérdida.</strong> Se acredita una restricción de derechos o una carga añadida.</li>
          <li><strong>Mixto.</strong> Se acreditan efectos en ambas direcciones, que pueden corresponder a colectivos distintos.</li>
          <li><strong>Pendiente de evaluación.</strong> La evidencia disponible no permite concluir la dirección del efecto, hay comparaciones incompatibles o falta revisar parte del ámbito.</li>
        </ul>
        <p>La etiqueta resume los efectos documentados por colectivo de forma cualitativa. Cuando una comparación acredita dos direcciones y quedan aspectos sin evaluar, se indica el resultado mixto junto con su alcance parcial. La inteligencia artificial puede proponer observaciones para revisión editorial. La comparación publicada se respalda con documentos oficiales.</p>
        <h2>Incertidumbre interpretativa</h2>
        <p>La verificación documental describe el respaldo oficial de un hecho. La incertidumbre interpretativa describe cuánto se ha podido concluir sobre sus efectos. La ficha puede acreditar que un artículo cambió y mantener pendiente la evaluación de sus consecuencias.</p>
        <ul>
          <li><strong>Evaluación acotada al alcance descrito.</strong> Se han evaluado las comparaciones de ese ámbito. La ficha puede indicar que no se acredita un efecto direccional.</li>
          <li><strong>Evaluación parcial.</strong> Se han evaluado algunos efectos y quedan otros por resolver.</li>
          <li><strong>Evaluación sin resolver.</strong> Los efectos disponibles son insuficientes para concluir una valoración.</li>
        </ul>
        <h2>Actuaciones de las instituciones</h2>
        <p>La iniciativa identifica a quien presentó el texto. La aprobación identifica al órgano y su acto. El apoyo parlamentario se documenta con el expediente, la cámara, la fase y el objeto de cada votación. La convalidación de un real decreto-ley se registra como un acto distinto. La ejecución requiere un acto posterior documentado.</p>
        <p>Los recuentos de grupo acreditan el voto registrado para ese grupo en la sesión. El filtro por partido se limita a vínculos fechados y acreditados con grupos que tienen desglose. La ausencia de resultados indica falta de datos que coincidan con el filtro.</p>
        <p>La coincidencia temporal con un gobierno describe una fecha. Una atribución política específica requiere evidencia del acto y de su autoría. La metodología excluye rankings políticos y deja fuera las inferencias causales a partir de recuentos, calendarios o coincidencias.</p>
        <h2>Fuentes oficiales y correcciones</h2>
        <p>El BOE y los diarios autonómicos documentan la publicación y las redacciones. El Congreso y el Senado documentan el expediente y sus votaciones. Los registros de cada ficha enlazan los documentos con sus localizadores.</p>
        <ul>
          <li><a href="https://www.boe.es/buscar/legislacion.php">Legislación y textos consolidados del BOE</a></li>
          <li><a href="https://www.congreso.es/es/opendata/votaciones">Datos abiertos de votaciones del Congreso</a></li>
          <li><a href="https://www.senado.es/web/actividadparlamentaria/iniciativas/ayuda/buscadoriniciativas/index.html?lang=es_ES">Buscador de iniciativas y expedientes del Senado</a></li>
          <li><a href={paths.sources}>Historial de correcciones y cobertura por fuente</a></li>
        </ul>
        <a className="button" href={paths.catalog}>Ver fichas y fuentes</a>
      </div>
    </section>
  );
}

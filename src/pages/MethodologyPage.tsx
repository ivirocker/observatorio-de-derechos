import type { Catalog } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';

export function MethodologyPage({ manifest }: { manifest: Catalog['manifest'] }) {
  return (
    <section className="shell content-section page">
      <div className="prose">
        <h1>Metodología</h1>
        <h2>Alcance del corte</h2>
        <p>El proyecto abarca España desde el <time dateTime={manifest.scopeStart}>{formatDate(manifest.scopeStart)}</time>. El corte piloto {manifest.dataVersion} reúne las fichas verificadas para esta primera fase. La revisión de cobertura histórica sigue en curso.</p>
        <h2>Documentación de los cambios</h2>
        <p>Cada ficha distingue la aprobación, la publicación y la entrada en vigor. Las votaciones conservan su propia fecha, cámara y acta. La comparación cita la redacción anterior y la modificadora.</p>
        <h2>Evaluación del impacto</h2>
        <p>La verificación documental acredita hechos y referencias. La clasificación como ganancia, pérdida o cambio mixto requiere acreditar sus efectos. La ficha identifica los casos pendientes de evaluación.</p>
        <a className="button" href={paths.catalog}>Ver fichas y fuentes</a>
      </div>
    </section>
  );
}

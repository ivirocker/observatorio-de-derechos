import type { Catalog } from '../../shared/model/catalog.ts';
import { ChangeCard } from '../components/ChangeCard';
import { WeeklyNews } from '../components/WeeklyNews';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';

export function HomePage({ catalog }: { catalog: Catalog }) {
  const { manifest, release } = catalog;
  return (
    <>
      <section className="hero">
        <div className="shell hero-layout">
          <div className="hero-content">
            <p className="eyebrow">Legislación y actividad parlamentaria</p>
            <h1>Derechos en España, documentados.</h1>
            <p>Consulta qué cambió en la ley, cómo se votó y qué fuentes lo acreditan.</p>
            <a className="button button-primary" href={paths.catalog}>Consultar el catálogo</a>
          </div>
          <aside className="coverage" aria-label="Cobertura del catálogo">
            <p className="eyebrow">{manifest.coverage === 'pilot' ? 'Corte piloto' : 'Cobertura parcial'}</p>
            <strong>{release.changes.length}</strong>
            <span>{release.changes.length === 1 ? 'ficha documentada' : 'fichas documentadas'}</span>
            <hr />
            <p>Revisión del corte <time dateTime={manifest.reviewedOn}>{formatDate(manifest.reviewedOn)}</time></p>
            <a href={paths.methodology}>Alcance y fuentes</a>
          </aside>
        </div>
      </section>
      <WeeklyNews />
      <section className="shell content-section" aria-labelledby="latest-heading">
        <h2 id="latest-heading">Cambios documentados</h2>
        {release.changes.map((record) => <ChangeCard key={record.id} change={record} />)}
        {release.changes.length === 0 && <p>Este corte aún no contiene fichas documentadas.</p>}
      </section>
    </>
  );
}

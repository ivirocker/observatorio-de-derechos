import type { Catalog } from '../../shared/model/catalog.ts';
import { ChangeCard } from '../components/ChangeCard';
import { DataBars } from '../components/DataBars';
import { WeeklyNews } from '../components/WeeklyNews';
import { byPublication, frequencies, publicationYears, uniqueVotes } from '../data/views';
import { formatNumber, shortDate } from '../design-system/format';
import { paths, withParams } from '../navigation/routes';

export function HomePage({ catalog }: { catalog: Catalog }) {
  const { manifest, release } = catalog;
  const changes = release.changes;
  const years = publicationYears(changes, manifest.scopeStart, manifest.reviewedOn);
  const categories = [...frequencies(changes, (entry) => entry.category)].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es'));
  const latest = [...changes].sort(byPublication).slice(0, 4);
  return (
    <>
      <section className="shell hero" aria-labelledby="home-heading">
        <div className="hero-layout">
          <div className="hero-content">
            <p className="section-label"><span className="status-dot" aria-hidden="true" />Legislación y actividad parlamentaria</p>
            <h1 id="home-heading">Derechos en España, documentados.</h1>
            <p className="lead">Qué cambió en la ley, cómo se votó y qué fuentes lo acreditan.</p>
            <div className="actions">
              <a className="button button-primary" href={paths.catalog}>Explorar los derechos <span aria-hidden="true">↗</span></a>
              <a className="text-link" href={paths.methodology}>Cómo verificamos</a>
            </div>
          </div>
          <aside className="hero-register" aria-label="Cobertura del catálogo">
            <header><span>Cobertura {manifest.coverage === 'pilot' ? 'piloto' : 'parcial'}</span><a href={paths.dashboard}>Ver panorama <span aria-hidden="true">↗</span></a></header>
            <div className="register-total">
              <strong>{formatNumber(changes.length)}</strong>
              <h2>{changes.length === 1 ? 'ficha documentada' : 'fichas documentadas'}</h2>
            </div>
            <p className="register-caption">Fichas por año de publicación</p>
            <DataBars rows={years} axisLabel="Año de publicación" href={(year) => withParams(paths.catalog, { year })} />
          </aside>
        </div>
        <dl className="home-metrics">
          <div><dt>Seguimiento desde</dt><dd><time dateTime={manifest.scopeStart}>{shortDate(manifest.scopeStart)}</time></dd></div>
          <div><dt>Votaciones vinculadas</dt><dd>{formatNumber(uniqueVotes(changes).length)}</dd></div>
          <div><dt>Última revisión</dt><dd><time dateTime={manifest.reviewedOn}>{shortDate(manifest.reviewedOn)}</time></dd></div>
          <div><dt>Corte de datos</dt><dd><a href={paths.sources}>{manifest.dataVersion}</a></dd></div>
        </dl>
      </section>
      <div className="shell home-index">
        <section aria-labelledby="latest-heading">
          <div className="section-heading">
            <h2 id="latest-heading">Cambios documentados</h2>
            <a className="text-link" href={paths.catalog}>Ver todas las fichas</a>
          </div>
          {latest.map((record) => <ChangeCard key={record.id} change={record} />)}
          {latest.length === 0 && <p>Este corte aún no contiene fichas documentadas.</p>}
        </section>
        <section className="topic-index" aria-labelledby="topic-heading">
          <h2 id="topic-heading">Temas</h2>
          {categories.length ? <ul>
            {categories.map(([category, count]) => (
              <li key={category}><a href={withParams(paths.catalog, { category })}>{category}<span>{formatNumber(count)}</span></a></li>
            ))}
          </ul> : <p>Aún no hay temas con fichas publicadas.</p>}
          <a className="text-link" href={paths.following}>Elegir los temas que sigo</a>
        </section>
      </div>
      <WeeklyNews />
    </>
  );
}

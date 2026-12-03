import type { Catalog } from '../../shared/model/catalog.ts';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { options, timelineFor } from '../data/views';
import { formatNumber, shortDate } from '../design-system/format';
import { detailPath, paths, replaceParams } from '../navigation/routes';

export function TimelinePage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const { changes, evidence } = catalog.release;
  const selection = params.get('id') ?? '';
  const selected = changes.find(({ id }) => id === selection);
  const year = params.get('year') ?? '';
  const events = (selection ? (selected ? [selected] : []) : changes).flatMap((change) =>
    timelineFor(change).map((event) => ({ ...event, change })),
  ).sort((a, b) => b.date.localeCompare(a.date) || a.change.title.localeCompare(b.change.title, 'es'));
  const years = options(events.map(({ date }) => date.slice(0, 4))).reverse();
  const eventTypes = options(events.map(({ label }) => label));
  const eventType = params.get('event') ?? '';
  const visible = events.filter(({ date, label }) => (!year || date.startsWith(year + '-')) && (!eventType || eventType === label));
  const sources = new Map(evidence.map((source) => [source.id, source]));
  return (
    <section className="shell content-section page">
      <PageIntro title="Cronología" description={selected?.title ?? 'Consulta los hitos documentados, desde la iniciativa hasta la entrada en vigor.'}>
        {selection && <a className="text-link" href={paths.timeline}>Ver todos los cambios</a>}
      </PageIntro>
      <div className="filters filters-inline" role="group" aria-label="Filtrar cronología">
        <FilterSelect name="year" label="Año del hito" empty="Todo el periodo" value={year} options={years}
          onChange={(value) => replaceParams({ id: selection, year: value, event: eventType })} />
        <FilterSelect name="event" label="Tipo de hito" empty="Todos" value={eventType} options={eventTypes}
          onChange={(value) => replaceParams({ id: selection, year, event: value })} />
      </div>
      <p className="result-count" role="status">{formatNumber(visible.length)} {visible.length === 1 ? 'hito documentado' : 'hitos documentados'}</p>
      {visible.length ? options(visible.map(({ date }) => date.slice(0, 4))).reverse().map((group) => (
        <section className="year-group" key={group} aria-labelledby={'year-' + group}>
          <h2 id={'year-' + group}>{group}</h2>
          <ol className="timeline">
            {visible.filter(({ date }) => date.startsWith(group + '-')).map(({ kind, date, label, references, change }) => (
              <li key={[change.id, kind, date, ...references].join('/')}>
                <time dateTime={date}>{shortDate(date)}</time>
                <div>
                  <p className="category">{label}</p>
                  <h3><a href={detailPath(change.id)}>{change.title}</a></h3>
                  {references.length ? <details className="source-disclosure">
                    <summary>Fuentes del hito</summary>
                    <ul>{references.map((id) => {
                      const source = sources.get(id);
                      return source && <li key={id}><a href={source.url}>{source.title}</a></li>;
                    })}</ul>
                  </details> : <p className="muted">Fuente del hito pendiente de enlazar.</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )) : <EmptyState>No hay hitos documentados con estos filtros.</EmptyState>}
    </section>
  );
}

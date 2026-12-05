import { useDocumentedNews } from '../data/use-documented-news';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { newsStart, newsTypes, weeklyNewsSummary, type NewsKind } from '../data/news';
import { madridDay } from '../data/recent-votes';
import { EmptyState } from '../components/Interface';
import { formatDate, formatNumber } from '../design-system/format';
import { VoteCard, NewsCardContent } from '../components/VoteCard';
import { voteLegalStatus } from '../data/vote-legal-status';
import type { PersonalLibrary } from '../data/personal-library';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 20;
const periods = [7, 30, 90] as const;
type Period = typeof periods[number];
type NewsView = 'actual' | 'archive';
const viewKinds: Record<NewsView, readonly NewsKind[]> = {
  actual: ['vote', 'legal'],
  archive: ['historical', 'correction'],
};
const viewNames = { actual: 'Actualidad', archive: 'Archivo y mejoras' } as const;

export default function NewsPage({ votes, register, checkedOn, catalog, inventory, params, personal }: {
  votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; checkedOn?: string; catalog?: Catalog; inventory?: ParliamentaryInventory; params: URLSearchParams; personal: PersonalLibrary;
}) {
  const today = madridDay();
  const period = params.get('days');
  const days: Period = period === '30' ? 30 : period === '90' ? 90 : 7;
  const requested = params.get('type') ?? '';
  const requestedKind = Object.hasOwn(newsTypes, requested) ? requested as NewsKind : '';
  // Old links with a type but no view keep their meaning.
  const view: NewsView = params.get('view') === 'archive' || (params.get('view') !== 'actual' &&
    (requestedKind === 'historical' || requestedKind === 'correction')) ? 'archive' : 'actual';
  const kinds = viewKinds[view];
  const kind = requestedKind && kinds.includes(requestedKind) ? requestedKind : '';
  const start = newsStart(today, days);
  const news = useDocumentedNews({votes, register, catalog, inventory, today, days});
  const summary = weeklyNewsSummary(news.items);
  const countFor = (v: NewsView) => viewKinds[v].reduce((total, key) => total + summary.counts[key], 0);
  const all = news.items.filter(item => kinds.includes(item.kind));
  const items = kind ? all.filter(item => item.kind === kind) : all;
  const voteById = new Map(votes.map(vote => [vote.id, vote]));
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const requestedPage = Number(params.get('page') ?? '1');
  const currentPage = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pageCount) : 1;
  const query = (d: Period, v: NewsView, k: NewsKind | '', p = 1) => ({
    days: d === 7 ? '' : String(d), view: v === 'archive' ? 'archive' : '', type: k, page: p > 1 ? String(p) : '',
  });
  const set = (d: Period, v: NewsView, k: NewsKind | '', p = 1) => replaceParams(query(d, v, k, p));
  const back = withParams(paths.news, query(days, view, kind, currentPage));
  const pending = news.state === 'loading';
  const displayCount = (n: number) => pending ? '…' : formatNumber(n);
  return <section className="shell page content-section news-page">
    <header className="vote-index-header news-heading">
      <h1>Novedades</h1>
      <p className="lead">Descubre qué se ha votado y qué cambios pueden afectar a tus derechos.</p>
      <p className="vote-coverage">Registro parcial desde 2020.{checkedOn && <> Última consulta del Congreso: <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>.</>}</p>
    </header>
    <div className="news-controls">
      <p className="news-filter-label" aria-hidden="true">Periodo</p>
      <div className="news-periods" role="group" aria-label="Periodo de novedades">
        {periods.map(d => <button key={d} type="button" className="button" aria-pressed={days === d} onClick={() => set(d, view, kind)}>{d} días</button>)}
      </div>
      <p className="news-meta">Del {formatDate(start)} al {formatDate(today)} · hora de Madrid</p>
      <section className="news-weekly-summary news-period-summary" aria-label="Resumen del periodo">
        <div className="news-views" role="group" aria-label="Sección de novedades">
          {(Object.keys(viewNames) as NewsView[]).map(v => <button key={v} type="button" className="button" aria-pressed={view === v} onClick={() => set(days, v, '')}>
            <span>{viewNames[v]}</span><strong className="news-view-count">{displayCount(countFor(v))}</strong>
          </button>)}
        </div>
        <p className="news-view-explanation">{view === 'actual' ? 'Votaciones recientes y fechas clave de las normas.' : 'Fichas antiguas incorporadas y correcciones del Observatorio. No son nuevos cambios legales.'}</p>
        <p className="news-filter-label" aria-hidden="true">Tipo de novedad</p>
        <div className="news-types" role="group" aria-label="Tipo de novedad">
          <button type="button" className="button" aria-pressed={!kind} onClick={() => set(days, view, '')}><span>Todas</span><strong>{displayCount(all.length)}</strong></button>
          {kinds.map(id => <button type="button" className="button" key={id} aria-pressed={kind === id} onClick={() => set(days, view, kind === id ? '' : id)}><span>{newsTypes[id]}</span><strong>{displayCount(summary.counts[id])}</strong></button>)}
        </div>
        {pending ? <p role="status" className="vote-source-note">Completando el resumen con el historial editorial…</p> :
          news.partial && <p role="status" className="vote-source-note">Recuento parcial: falta información de alguna fuente o del historial.</p>}
      </section>
    </div>
    <div className="news-feed-heading">
      <h2>{view === 'actual' ? 'Lo más reciente' : 'Actualizaciones del archivo'}</h2>
      <p role="status">{pending ? 'Cargando novedades…' : formatNumber(items.length) + (items.length === 1 ? ' novedad registrada' : ' novedades registradas')}</p>
    </div>
    {items.length ? <ul className="vote-list news-feed">{items.slice((currentPage-1)*pageSize, currentPage*pageSize).map(item => {
      const vote = item.voteId ? voteById.get(item.voteId) : undefined;
      return <li key={item.id}>{vote ? <VoteCard vote={vote} news={item} personal={personal} initiatives={inventory?.initiatives} legalItems={voteLegalStatus(vote, inventory, catalog)} href={withParams(votePath(vote.id), {volver:back})}/> : <article className="vote-card news-card-static">
        <div className="card-meta"><span className="news-kind">{item.milestone ?? newsTypes[item.kind]}</span><time dateTime={item.date}>{formatDate(item.date)}</time></div>
        <h3>{item.title}</h3><NewsCardContent item={item}/>
      </article>}</li>;
    })}</ul> : !pending && <EmptyState>
      <strong>{news.partial ? 'No hay resultados con los datos disponibles' : 'No hay novedades registradas'}</strong>
      <p>{news.partial ? 'El registro está incompleto; pueden faltar novedades.' : 'No se han registrado novedades de este tipo en el periodo elegido. Esto no descarta actividad parlamentaria.'}</p>
      <div className="actions">{days < 90 && <button type="button" className="button" onClick={() => set(days === 7 ? 30 : 90, view, kind)}>Consultar {days === 7 ? 30 : 90} días</button>}{kind && <button type="button" className="button" onClick={() => set(days, view, '')}>Ver todos los tipos</button>}<a className="button" href={paths.parliament}>Ver votaciones</a></div>
    </EmptyState>}
    {pageCount > 1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de novedades"><button type="button" className="button" disabled={currentPage === 1} onClick={() => set(days, view, kind, currentPage-1)}>Anterior</button><span>Página {currentPage} de {pageCount}</span><button type="button" className="button" disabled={currentPage === pageCount} onClick={() => set(days, view, kind, currentPage+1)}>Siguiente</button></div>}
    <details className="right-disclosure news-data-notes">
      <summary>Cómo obtenemos esta información</summary>
      <p>Las votaciones se fechan el día en que se celebraron. Las fichas históricas se muestran por su primera incorporación acreditada, al menos siete días después de la votación, no por la fecha de consulta. Si ambas fechas entran en el periodo, son dos hechos distintos. Las incorporaciones sin esa fecha no se contabilizan. Los hitos legales se fechan por hechos acreditados del BOE y las correcciones por su registro documental.</p>
      <p>Solo incluimos hechos relacionados con las votaciones del Congreso presentes en el catálogo, no noticias de prensa ni toda la actividad legislativa. Una novedad puede tener varios hitos. El resumen cuenta hechos, no leyes distintas ni mejoras de derechos.</p>
      {pending && <p>Consultando el historial editorial…</p>}{news.state === 'partial' && <p>Historial editorial incompleto o no disponible. Las correcciones antiguas pueden faltar.</p>}{!register && <p>Registro automático no disponible: las incorporaciones históricas pueden faltar.</p>}
    </details>
  </section>;
}

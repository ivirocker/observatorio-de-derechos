import { useDocumentedNews } from '../data/use-documented-news';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { newsStart, newsTypes, weeklyNewsSummary, type NewsKind } from '../data/news';
import { madridDay } from '../data/recent-votes';
import { EmptyState } from '../components/Interface';
import { formatDate, formatNumber } from '../design-system/format';
import { VoteCard, NewsCardSources } from '../components/VoteCard';
import { voteLegalStatus } from '../data/vote-legal-status';
import type { PersonalLibrary } from '../data/personal-library';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 20;
export default function NewsPage({ votes, register, checkedOn, catalog, inventory, params, personal }: {
  votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; checkedOn?: string; catalog?: Catalog; inventory?: ParliamentaryInventory; params: URLSearchParams; personal: PersonalLibrary;
}) {
  const today = madridDay();
  const period = params.get('days');
  const days = period === '30' ? 30 : period === '90' ? 90 : 7;
  const requested = params.get('type') ?? '';
  const kind = Object.hasOwn(newsTypes,requested) ? requested as NewsKind : '';
  const start = newsStart(today,days);
  const news = useDocumentedNews({votes,register,catalog,inventory,today,days});
  const all = news.items;
  const weekly = weeklyNewsSummary(news.week);
  const items = kind ? all.filter(item=>item.kind===kind) : all;
  const voteById = new Map(votes.map(vote=>[vote.id,vote]));
  const pageCount = Math.max(1,Math.ceil(items.length/pageSize));
  const requestedPage = Number(params.get('page') ?? '1');
  const currentPage = Number.isSafeInteger(requestedPage)&&requestedPage>0?Math.min(requestedPage,pageCount):1;
  const set = (key:string,value:string)=>replaceParams({days:days===7?'':String(days),type:kind,[key]:value,page:key==='page'?value:''});
  const back = withParams(paths.news,{days:days===7?'':String(days),type:kind,page:currentPage>1?String(currentPage):''});
  return <section className="shell page content-section news-page">
    <header className="vote-index-header"><h1>Noticias y novedades</h1><p className="lead">Qué ha ocurrido y qué se ha incorporado al Observatorio.</p>
      <p className="vote-coverage">Congreso y normas vinculadas. Cobertura parcial desde 2020.{checkedOn && <> Última consulta automática: <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>.</>}</p></header>
    <section className="news-weekly-summary" aria-labelledby="weekly-summary-heading">
      <div className="news-meta"><span>Últimos 7 días · {formatDate(newsStart(today,7))} – {formatDate(today)}</span></div>
      <h2 id="weekly-summary-heading">Resumen semanal</h2>
      <p className="news-weekly-total">{formatNumber(weekly.total)} {weekly.total===1?'novedad documentada':'novedades documentadas'}</p>
      {news.state==='loading' && <p className="vote-source-note">Completando el resumen con el historial editorial…</p>}
      {news.partial && <p className="vote-source-note">Resumen parcial: alguna fuente o el historial no está disponible.</p>}
      <dl className="news-weekly-counts">{Object.entries(newsTypes).map(([id,label])=><div key={id}><dt>{label}</dt><dd>{formatNumber(weekly.counts[id as NewsKind])}</dd></div>)}</dl>
      {weekly.latest.length ? <><h3>Últimos hechos documentados por tipo</h3><ul className="news-weekly-latest">{weekly.latest.map(item=><li key={item.id}><span className="news-kind">{newsTypes[item.kind]} · {formatDate(item.date)}</span><p>{item.voteId?<a href={withParams(votePath(item.voteId),{volver:back})}>{item.title}</a>:item.title}</p><p>{item.description}</p></li>)}</ul></>:<p>No hay novedades documentadas durante estos siete días. La cobertura del catálogo es parcial.</p>}
      <p className="vote-source-note">Resumen automático basado en el catálogo, independiente del periodo y tipo elegidos abajo. No mide la importancia política ni afirma que se haya revisado toda la actividad del Congreso.</p>
    </section>
    <div className="news-controls">
      <label className="field"><span>Periodo de novedades</span><select value={String(days)} onChange={event=>set('days',event.target.value)}><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></select></label>
      <p className="vote-source-note">Del {formatDate(start)} al {formatDate(today)}, ambos incluidos (hora de Madrid).</p>
      <div className="news-types" role="group" aria-label="Tipo de novedad">
        <button type="button" className="button" aria-pressed={!kind} onClick={()=>set('type','')}><strong>{formatNumber(all.length)}</strong>Todas</button>
        {Object.entries(newsTypes).map(([id,label])=><button type="button" className="button" key={id} aria-pressed={kind===id} onClick={()=>set('type',kind===id?'':id)}><strong>{formatNumber(all.filter(item=>item.kind===id).length)}</strong>{label}</button>)}
      </div>
    </div>
    <p role="status">{formatNumber(items.length)} {items.length===1?'novedad documentada':'novedades documentadas'}</p>
    {items.length ? <ul className="vote-list news-feed">{items.slice((currentPage-1)*pageSize,currentPage*pageSize).map(item=>{
      const vote = item.voteId ? voteById.get(item.voteId) : undefined;
      return <li key={item.id}>{vote ? <VoteCard vote={vote} news={item} personal={personal} legalItems={voteLegalStatus(vote,inventory,catalog)} href={withParams(votePath(vote.id),{volver:back})}/> : <article className="vote-card news-card-static">
        <div className="card-meta"><span className="news-kind">{newsTypes[item.kind]}</span><time dateTime={item.date}>{formatDate(item.date)}</time></div>
        <h2>{item.title}</h2><p>{item.description}</p><NewsCardSources item={item}/>
      </article>}</li>;
    })}</ul>:<EmptyState>No hay novedades documentadas de este tipo en el periodo elegido. Esto no significa que no haya habido actividad parlamentaria. Amplía el periodo o consulta todas las votaciones.</EmptyState>}
    {pageCount>1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de novedades"><button type="button" className="button" disabled={currentPage===1} onClick={()=>set('page',String(currentPage-1))}>Anterior</button><span>Página {currentPage} de {pageCount}</span><button type="button" className="button" disabled={currentPage===pageCount} onClick={()=>set('page',String(currentPage+1))}>Siguiente</button></div>}
    <div className="news-data-notes"><h2>Cómo se construyen las novedades</h2><p>Una votación reciente se fecha por su celebración. Las incorporaciones históricas requieren fecha registrada de primera inclusión al menos siete días después de la votación; no se utiliza la fecha de consulta. Si ambas fechas entran en el periodo, se muestran dos hechos distintos, la celebración y la incorporación. Las fichas anteriores sin esa fecha quedan fuera de ese apartado. Los cambios jurídicos se fechan por hitos acreditados del BOE y las correcciones por su registro documental.</p>
      <p>Solo se incluyen hechos vinculados a votaciones del Congreso presentes en el catálogo, no noticias de prensa ni toda la actividad legislativa. Una novedad puede tener varios hitos distintos.</p>
      {news.state==='loading'&&<p>Consultando el historial editorial…</p>}{news.state==='partial'&&<p>Historial editorial incompleto o no disponible. Las correcciones antiguas pueden faltar.</p>}{!register&&<p>Registro automático no disponible: las incorporaciones históricas pueden faltar.</p>}
    </div>
  </section>;
}

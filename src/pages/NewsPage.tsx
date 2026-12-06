import { SectionHero } from '../components/SectionHero';
import type { DocumentedNews } from '../data/use-documented-news';
import { useEffect, useMemo, useRef, useState } from 'react';
import { voteTopicEntries, isVoteTopic } from '../../shared/model/vote-topics.ts';
import { newsPeriod, newsEventDate, newsEventPath, newsSearchIndex, filterNews, groupNews } from '../data/news-filters';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { congressSourceKey } from '../../shared/data/congress-register.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { buildNews, newsStart, newsTypes, weeklyNewsSummary, type NewsKind, type NewsItem } from '../data/news';
import { madridDay } from '../data/recent-votes';
import { EmptyState } from '../components/Interface';
import { formatDate, formatNumber } from '../design-system/format';
import { VoteCard, NewsCardContent } from '../components/VoteCard';
import { voteLegalStatus } from '../data/vote-legal-status';
import type { PersonalLibrary } from '../data/personal-library';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';
import { NewsSourceStatus } from '../components/NewsSourceStatus';
import { relatedNews } from '../data/news-trace';

const pageSize = 20;
const periods = [7, 30, 90] as const;
type Period = typeof periods[number];
type NewsView = 'actual' | 'archive';
const viewKinds: Record<NewsView, readonly NewsKind[]> = {
  actual: ['vote', 'legal'],
  archive: ['historical', 'correction'],
};
const viewNames = { actual: 'Actualidad', archive: 'Archivo y mejoras' } as const;

export default function NewsPage({ news, votes, register, checkedOn, catalog, inventory, params, personal }: {
  news: DocumentedNews; votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; checkedOn?: string; catalog?: Catalog; inventory?: ParliamentaryInventory; params: URLSearchParams; personal: PersonalLibrary;
}) {
  const today = madridDay();
  const lastDay = checkedOn ?? today;
  const lastUpdates = useMemo(() => {
    const ids = new Set(votes.flatMap(vote => [vote.id, vote.identity ?? vote.id, ...vote.aliases]));
    const relevant = (register ?? []).filter(row => ids.has(congressSourceKey(row.url)?.id ?? ''));
    const additions = relevant.filter(row => row.firstRecordedOn === lastDay).length;
    const documentary = new Set(relevant.filter(row => row.documentaryUpdates?.some(update => update.on === lastDay)).map(row => congressSourceKey(row.url)?.id));
    for (const vote of votes) if (vote.explanation?.fact?.reviewedOn === lastDay) documentary.add(vote.identity ?? vote.id);
    return { additions, improvements:documentary.size, records:(register ?? []).filter(row => row.firstRecordedOn === lastDay).length };
  },[register,votes,lastDay]);
  const days: Period = newsPeriod(params);
  const eventDate = newsEventDate(params,today);
  const eventId = eventDate ? (params.get('event')??'').slice(0,600) : '';
  const end = eventDate??today;
  const q = (params.get('q')??'').slice(0,180);
  const requestedTopic=params.get('topic')??'';
  const topic=isVoteTopic(requestedTopic)?requestedTopic:'';
  const followed=params.get('followed')==='1';
  const requested = params.get('type') ?? '';
  const requestedKind = Object.hasOwn(newsTypes, requested) ? requested as NewsKind : '';
  // Old links with a type but no view keep their meaning.
  const view: NewsView = params.get('view') === 'archive' || (params.get('view') !== 'actual' &&
    (requestedKind === 'historical' || requestedKind === 'correction')) ? 'archive' : 'actual';
  const kinds = viewKinds[view];
  const kind = requestedKind && kinds.includes(requestedKind) ? requestedKind : '';
  const start = newsStart(end, days);
  const voteById = useMemo(()=>new Map(votes.map(vote=>[vote.id,vote])),[votes]);
  const index = useMemo(()=>newsSearchIndex(news.items,voteById,inventory?.initiatives??[]),[news.items,voteById,inventory]);
  const matching = useMemo(()=>filterNews(index,q,topic,personal.library.topics,followed,eventId),[index,q,topic,personal.library.topics,followed,eventId]);
  const summary = weeklyNewsSummary(matching);
  const countFor = (v: NewsView) => viewKinds[v].reduce((total, key) => total + summary.counts[key], 0);
  const all = matching.filter(item => kinds.includes(item.kind));
  const items = kind ? all.filter(item => item.kind === kind) : all;
  const requestedPage = Number(params.get('page') ?? '1');
  const pages = Number.isSafeInteger(requestedPage)&&requestedPage>0?Math.min(requestedPage,100):1;
  const shown = items.slice(0,pages*pageSize);
  const groups=groupNews(shown);
  const [traceRequested,setTraceRequested]=useState(false);
  const traceEvents=useMemo(()=>traceRequested?[...new Map([...buildNews({votes,register,catalog,inventory,today,days:Math.floor((Date.parse(today)-Date.parse('2020-01-01'))/86_400_000)+1}),...news.items].map(item=>[item.id,item])).values()]:[],[traceRequested,votes,register,catalog,inventory,today,news.items]);
  const query = (d: Period, v: NewsView, k: NewsKind | '', p = 1) => ({
    days: d === 7 ? '' : String(d), view: v === 'archive' ? 'archive' : '', type: k, page: p > 1 ? String(p) : '',
    q,topic,followed:followed?'1':'',on:eventDate??'',event:eventId,
  });
  const set = (d: Period, v: NewsView, k: NewsKind | '', p = 1) => replaceParams(query(d, v, k, p));
  const change=(patch:Record<string,string>)=>replaceParams({...query(days,view,kind),...patch});
  const back = withParams(paths.news, query(days,view,kind,pages));
  const pending = news.state === 'loading';
  const displayCount = (n: number) => pending ? '…' : formatNumber(n);
  const activeFilters=Boolean(q||topic||followed||kind||eventId||days!==7||view!=='actual');
  const restored=useRef(false);
  useEffect(()=>{
    if(pending||restored.current)return;
    try{
      const raw=sessionStorage.getItem('observatorio-news-scroll');
      if(!raw){restored.current=true;return;}
      const saved=JSON.parse(raw) as {path?:string;y?:number;id?:string;offset?:number};
      if(saved.path!==back){restored.current=true;return;}
      const frame=requestAnimationFrame(()=>{
        restored.current=true;
        try{sessionStorage.removeItem('observatorio-news-scroll');}catch{/* restricted storage */}
        const card=[...document.querySelectorAll<HTMLElement>('[data-news-id]')].find(el=>el.dataset.newsId===saved.id);
        const y=card&&Number.isFinite(saved.offset)?window.scrollY+card.getBoundingClientRect().top-saved.offset!:saved.y;
        if(typeof y==='number'&&Number.isFinite(y))window.scrollTo({top:Math.max(0,y),behavior:'instant'});
      });
      return ()=>cancelAnimationFrame(frame);
    }catch{return;}
  },[back,pending]);
  const remember=(item:NewsItem,el:HTMLElement)=>{
    try{sessionStorage.setItem('observatorio-news-scroll',JSON.stringify({path:back,y:window.scrollY,id:item.id,offset:el.getBoundingClientRect().top}));}catch{/* restricted storage */}
  };
  const dateLabel=(date:string)=>date===today?'Hoy':date===newsStart(today,2)?'Ayer':formatDate(date);
  return <section className="shell page content-section section-screen news-page">
    <SectionHero title="Novedades" kicker="Actualidad y archivo" art="news"
      lines={['Lo nuevo.', 'Lo que cambia.']}
      description="Descubre qué se ha votado y qué cambios pueden afectar a tus derechos."
      coverage={<><span>Registro parcial desde 2020.</span>{checkedOn && <span>Última consulta del Congreso: <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>.</span>}</>} />
    {register && <section className="news-weekly-summary news-period-summary" aria-label="Actividad de la última fecha de consulta">
      <h2>Última actividad registrada</h2>
      <p className="news-meta">{formatDate(lastDay)} · acumulado del día</p>
      <dl className="news-status-grid">
        <div><dt>Votaciones incorporadas al registro</dt><dd>{formatNumber(lastUpdates.records)}</dd></div>
        <div><dt>Votaciones incorporadas con ficha pública</dt><dd>{formatNumber(lastUpdates.additions)}</dd></div>
        <div><dt>Fichas con mejoras documentales</dt><dd>{formatNumber(lastUpdates.improvements)}</dd></div>
      </dl>
      <p className="vote-source-note">La fecha de incorporación corresponde al registro oficial, no necesariamente a la primera publicación de la ficha. Las mejoras no son nuevas leyes. El archivo conserva las novedades documentadas.</p>
    </section>}
    <div className="news-controls">
      {eventId&&<div className="news-shared-banner"><strong>Novedad compartida</strong><button className="button" type="button" onClick={()=>replaceParams({})}>Ver todas las novedades</button></div>}
      <label className="field news-search"><span>Buscar novedades</span><input type="search" value={q} maxLength={180} placeholder="Título, tema o colectivo…" onChange={event=>change({q:event.currentTarget.value,event:'',on:''})}/></label>
      <p className="news-filter-label" aria-hidden="true">Periodo</p>
      <div className="news-periods" role="group" aria-label="Periodo de novedades">
        {periods.map(d => <button key={d} type="button" className="button" aria-pressed={days === d} onClick={() => replaceParams({...query(d,view,kind),event:'',on:''})}>{d} días</button>)}
      </div>
      <p className="news-meta">Del {formatDate(start)} al {formatDate(end)} · hora de Madrid</p>
      <section className="news-weekly-summary news-period-summary" aria-label="Resumen del periodo">
        <div className="news-views" role="group" aria-label="Sección de novedades">
          {(Object.keys(viewNames) as NewsView[]).map(v => <button key={v} type="button" className="button" aria-pressed={view === v} onClick={() => replaceParams({...query(days,v,''),event:'',on:''})}>
            <span>{viewNames[v]}</span><strong className="news-view-count">{displayCount(countFor(v))}</strong>
          </button>)}
        </div>
        <p className="news-view-explanation">{view === 'actual' ? 'Votaciones recientes y fechas clave de las normas.' : 'Fichas antiguas incorporadas y correcciones del Observatorio. No son nuevos cambios legales.'}</p>
        <div className="news-selects">
          <label className="field"><span>Tema</span><select aria-label="Tema" value={topic} onChange={event=>change({topic:event.currentTarget.value,event:'',on:''})}><option value="">Todos los temas</option>{voteTopicEntries.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
          <label className="field news-types"><span>Tipo de novedad</span><select aria-label="Tipo de novedad" value={kind} onChange={event=>change({type:event.currentTarget.value,event:'',on:''})}><option value="">Todos los tipos ({displayCount(all.length)})</option>{kinds.map(id=><option key={id} value={id}>{newsTypes[id]} ({displayCount(summary.counts[id])})</option>)}</select></label>
        </div>
        <div className="news-followed-controls">
          <label><input type="checkbox" checked={followed} onChange={event=>change({followed:event.currentTarget.checked?'1':'',event:'',on:''})}/> Solo mis temas ({personal.library.topics.length})</label>
          {topic&&topic!=='pendiente'&&<button type="button" className="button" aria-pressed={personal.library.topics.includes(topic)} onClick={()=>personal.toggleTopic(topic)}>{personal.library.topics.includes(topic)?'Dejar de seguir tema':'Seguir este tema'}</button>}
          <a href={paths.following}>Gestionar mis temas</a>
        </div>
        {followed&&!personal.library.topics.length&&<p className="vote-source-note">Aún no sigues ningún tema. Elige uno o desactiva este filtro.</p>}
        {activeFilters&&<button type="button" className="button news-reset" onClick={()=>replaceParams({})}>Restablecer filtros</button>}
        {pending ? <p role="status" className="vote-source-note">Completando el resumen con el historial editorial…</p> :
          news.partial && <p role="status" className="vote-source-note">Recuento parcial: falta información de alguna fuente o del historial.</p>}
      </section>
    </div>
    <div className="news-feed-heading">
      <h2>{view === 'actual' ? 'Lo más reciente' : 'Actualizaciones del archivo'}</h2>
      <p role="status">{pending ? 'Cargando novedades…' : formatNumber(items.length) + (items.length === 1 ? ' novedad encontrada' : ' novedades encontradas')}</p>
    </div>
    {items.length ? <div className="news-chronology">{groups.map(([date,entries])=><section className="news-day" key={date} aria-label={'Novedades del '+formatDate(date)}>
      <h3 className="news-day-heading"><time dateTime={date}>{dateLabel(date)}</time><span>{formatNumber(entries.length)} {entries.length===1?'novedad mostrada':'novedades mostradas'}</span></h3>
      <ul className="vote-list news-feed">{entries.map(item=>{
        const vote=item.voteId?voteById.get(item.voteId):undefined;
        return <li key={item.id} data-news-id={item.id} onClickCapture={event=>{
          if(event.target instanceof Element&&event.target.closest('h2 a'))remember(item,event.currentTarget);
        }}>{vote?<VoteCard vote={vote} news={item} personal={personal} initiatives={inventory?.initiatives} legalItems={voteLegalStatus(vote,inventory,catalog)} href={withParams(votePath(vote.id),{volver:back})}/>:<article className="vote-card news-card-static">
          <div className="card-meta"><span className="news-kind">{item.milestone??newsTypes[item.kind]}</span><time dateTime={item.date}>{formatDate(item.date)}</time></div>
          <h3>{item.title}</h3><NewsCardContent item={item}/>
        </article>}<NewsTrace item={item} events={traceEvents} onOpen={()=>setTraceRequested(true)}/><NewsShare item={item}/></li>;
      })}</ul>
    </section>)}</div> : !pending && <EmptyState>
      <strong>{eventId?'Novedad compartida no disponible':activeFilters?'No hay novedades con estos filtros':news.partial?'No hay resultados con los datos disponibles':'No hay novedades registradas'}</strong>
      <p>{eventId?'El hecho puede haber sido corregido, retirado o no estar disponible en el corte actual.':news.partial?'El registro está incompleto; pueden faltar novedades.':'No se han registrado novedades que coincidan. Esto no descarta actividad parlamentaria.'}</p>
      <div className="actions">{days<90&&!eventId&&<button type="button" className="button" onClick={()=>set(days===7?30:90,view,kind)}>Consultar {days===7?30:90} días</button>}{activeFilters&&<button type="button" className="button" onClick={()=>replaceParams({})}>Quitar filtros</button>}<a className="button" href={paths.parliament}>Ver votaciones</a></div>
    </EmptyState>}
    {items.length>shown.length&&<div className="news-load-more"><p>Mostrando {formatNumber(shown.length)} de {formatNumber(items.length)}</p><button className="button" type="button" onClick={()=>set(days,view,kind,pages+1)}>Cargar más novedades</button></div>}
    <NewsSourceStatus checkedOn={checkedOn} legalReviewedOn={catalog?.manifest.reviewedOn} inventoryReviewedOn={inventory?.reviewedOn} historyState={news.state}/>
    <details className="right-disclosure news-data-notes">
      <summary>Cómo obtenemos esta información</summary>
      <p>Las votaciones se fechan el día en que se celebraron. Las fichas históricas se muestran por su primera incorporación acreditada, al menos siete días después de la votación, no por la fecha de consulta. Si ambas fechas entran en el periodo, son dos hechos distintos. Las incorporaciones sin esa fecha no se contabilizan. Los hitos legales se fechan por hechos acreditados del BOE y las correcciones por su registro documental.</p>
      <p>Solo incluimos hechos relacionados con las votaciones del Congreso presentes en el catálogo, no noticias de prensa ni toda la actividad legislativa. Una novedad puede tener varios hitos. El resumen cuenta hechos, no leyes distintas ni mejoras de derechos.</p>
      {pending && <p>Consultando el historial editorial…</p>}{news.state === 'partial' && <p>Historial editorial incompleto o no disponible. Las correcciones antiguas pueden faltar.</p>}{!register && <p>Registro automático no disponible: las incorporaciones históricas pueden faltar.</p>}
    </details>
  </section>;
}

// Share a dated event, not the current user's filters or followed topics.
function NewsShare({item}:{item:NewsItem}){
  const [message,setMessage]=useState('');
  const [manual,setManual]=useState(false);
  const url=new URL(newsEventPath(item),location.origin+location.pathname).href;
  async function share(){
    if(navigator.share){try{await navigator.share({title:item.title,url});return;}catch(error){if(error instanceof DOMException&&error.name==='AbortError')return;}}
    try{await navigator.clipboard.writeText(url);setMessage('Enlace copiado.');setManual(false);}
    catch{setManual(true);setMessage('Copia el enlace de esta novedad.');}
  }
  return <div className="news-share"><button type="button" className="button" onClick={()=>void share()} aria-label={'Compartir novedad: '+item.title}><svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7"/></svg>Compartir</button>
    {manual&&<label className="field"><span>Enlace a la novedad</span><input readOnly value={url} onFocus={event=>event.currentTarget.select()}/></label>}
    {message&&<p className="vote-source-note" role="status">{message}</p>}
  </div>;
}

function NewsTrace({item,events,onOpen}:{item:NewsItem;events:readonly NewsItem[];onOpen:()=>void}){
  const [open,setOpen]=useState(false);
  const related=useMemo(()=>open?relatedNews(item,events):[],[open,item,events]);
  return <details className="right-disclosure news-trace" onToggle={event=>{const value=event.currentTarget.open;setOpen(value);if(value)onOpen();}}>
    <summary>Fechas y acontecimientos relacionados</summary>
    {open&&<>
      <p className="vote-source-note">Relaciones documentadas por votación vinculada o identificador de norma; no es una cronología exhaustiva ni una declaración de vigencia.</p>
      <dl className="news-trace-dates">
        <div><dt>Fecha del acontecimiento</dt><dd><time dateTime={item.date}>{formatDate(item.date)}</time></dd></div>
        {item.recordedOn&&item.kind!=='historical'&&<div><dt>Incorporación al registro</dt><dd><time dateTime={item.recordedOn}>{formatDate(item.recordedOn)}</time></dd></div>}
        {item.retrievedOn&&<div><dt>Consulta del registro oficial</dt><dd><time dateTime={item.retrievedOn}>{formatDate(item.retrievedOn)}</time></dd></div>}
        {item.reviewedOn&&<div><dt>Revisión documental del hito</dt><dd><time dateTime={item.reviewedOn}>{formatDate(item.reviewedOn)}</time></dd></div>}
      </dl>
      <ol className="news-trace-list">{related.map(event=><li key={event.id}><time dateTime={event.date}>{formatDate(event.date)}</time><div><strong>{event.milestone??(event.kind==='vote'?'Votación en el Congreso':event.kind==='historical'?'Incorporación al archivo':'Corrección documental')}</strong><span>{event.id===item.id?' · Esta novedad':null}</span>{event.id!==item.id&&<a href={newsEventPath(event)}>{event.title}</a>}</div></li>)}</ol>
      <p className="vote-source-note">El historial de correcciones archivadas puede ser parcial.</p>
    </>}
  </details>;
}

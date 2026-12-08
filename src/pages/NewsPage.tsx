import type { UnreadNews } from '../data/unread-news';
import { SectionHero } from '../components/SectionHero';
import type { DocumentedNews } from '../data/use-documented-news';
import { useEffect, useMemo, useRef, useState } from 'react';
import { isVoteTopic } from '../../shared/model/vote-topics.ts';
import { newsPeriod, newsEventDate, newsEventPath, newsSearchIndex, filterNews, groupNews } from '../data/news-filters';
import { defaultNewsPeriod } from '../data/news-links';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { buildNews, newsStart, weeklyNewsSummary, type NewsKind, type NewsItem } from '../data/news';
import { madridDay } from '../data/recent-votes';
import { EmptyState } from '../components/Interface';
import { formatDate, formatNumber, shortDate } from '../design-system/format';
import { VoteCard, StandaloneNewsCard } from '../components/VoteCard';
import { voteLegalStatus } from '../data/vote-legal-status';
import type { PersonalLibrary } from '../data/personal-library';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';
import { relatedNews } from '../data/news-trace';
import { compactNewsCopy } from '../data/news-citizen-summary';
import { readableSourceUrls } from '../data/readable-sources';

const pageSize = 5;
const otherPageSize = 3;
const otherLabels = {legal:'cambios legales',historical:'incorporaciones',correction:'correcciones'} as const;
const votingPeriods = [7, 30, 90] as const;
const newsKinds = ['vote', 'legal', 'historical', 'correction'] as const;
const otherKinds = ['legal','historical','correction'] as const;
const pageKeys = { vote:'page', legal:'legalPage', historical:'archivePage', correction:'correctionPage' } as const;
const readPage = (value: string | null) => {
  const page = Number(value ?? '1');
  return Number.isSafeInteger(page) && page > 0 ? Math.min(page,100) : 1;
};
const kindHeadings = {
  legal: 'Cambios legales recientes',
  historical: 'Nuevas fichas del archivo histórico',
  correction: 'Mejoras y correcciones de fichas',
} as const;
const loadLabels = {
  vote: 'Ver más votaciones recientes',
  legal: 'Ver más cambios legales',
  historical: 'Ver más fichas del archivo',
  correction: 'Ver más correcciones',
} as const;
const scrollKey = 'observatorio-news-scroll';
type ReturnPosition = {path?:string;y?:number;id?:string;offset?:number};
function readReturn(): ReturnPosition | undefined {
  try {
    const raw = sessionStorage.getItem(scrollKey);
    return raw ? JSON.parse(raw) as ReturnPosition : undefined;
  } catch { return undefined; }
}


export default function NewsPage({ news, votes, register, catalog, inventory, params, personal, unread }: {
  news: DocumentedNews; votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; catalog?: Catalog; inventory?: ParliamentaryInventory; params: URLSearchParams; personal: PersonalLibrary; unread: UnreadNews;
}) {
  const today = madridDay();
  const days = newsPeriod(params);
  const eventDate = newsEventDate(params,today);
  const eventId = eventDate ? (params.get('event')??'').slice(0,600) : '';
  const end = eventDate??today;
  const onlyUnread = !eventId && params.get('sinConsultar') === '1';
  const q = (params.get('q')??'').slice(0,180);
  const requestedTopic=params.get('topic')??'';
  const topic=isVoteTopic(requestedTopic)?requestedTopic:'';
  const followed=params.get('followed')==='1';
  const requested = params.get('type') ?? '';
  // Retain the scope of explicitly filtered links from the previous layout.
  const view = params.get('view') === 'archive' ? 'archive' : params.get('view') === 'actual' ? 'actual' : '';
  const kinds = view === 'archive' ? newsKinds.slice(2) : view === 'actual' ? newsKinds.slice(0,2) : newsKinds;
  const kind = kinds.find(value=>value===requested) ?? '';
  const visibleKinds: readonly NewsKind[] = kind ? [kind] : kinds;
  const chronological = !kind && !view && !eventId;
  const showPeriods = !eventId && !onlyUnread && (chronological || kind==='vote');
  const start = newsStart(end, days);
  const voteById = useMemo(()=>new Map(votes.map(vote=>[vote.id,vote])),[votes]);
  const unreadItems = useMemo(() => {
    if (!onlyUnread || !unread.unread.size) return [];
    const candidates = votes.filter(vote => unread.unread.has(vote.id));
    const daysSince2020 = Math.floor((Date.parse(today) - Date.parse('2020-01-01')) / 86_400_000) + 1;
    const entries = buildNews({ votes:candidates, register, today, days:daysSince2020 });
    const recent = new Map(entries.filter(item => item.kind === 'vote').map(item => [item.voteId,item]));
    const historic = new Map(entries.filter(item => item.kind === 'historical').map(item => [item.voteId,item]));
    return candidates.flatMap(vote => {
      const entry = historic.get(vote.id) ?? recent.get(vote.id);
      if (!entry) return [];
      if (entry.kind === 'historical' || vote.date >= newsStart(today, 30)) return [entry];
      // A new local identity need not have an accredited accession event. Keep only the voting date.
      return [{ ...entry, id: 'unread:' + vote.id, kind: 'historical' as const,
        description: 'Ficha del archivo detectada desde tu referencia local. La fecha mostrada es la de la votación, no la de publicación en la app.' }];
    });
  }, [onlyUnread, unread.unread, votes, register, today]);
  const feedItems = onlyUnread ? unreadItems : news.items;
  const matching = useMemo(()=>{
    const items = q||topic||followed||eventId
      ? filterNews(newsSearchIndex(feedItems,voteById,inventory?.initiatives??[]),q,topic,personal.library.topics,followed,eventId)
      : feedItems;
    const displayed = chronological && !onlyUnread ? items.filter(item=>item.date>=start&&item.date<=end) : items;
    return [...displayed].sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'es')||a.id.localeCompare(b.id));
  },[feedItems,voteById,inventory,q,topic,personal.library.topics,followed,eventId,chronological,onlyUnread,start,end]);
  const showOther = chronological && !onlyUnread;
  const mainItems = showOther ? matching.filter(item=>item.kind==='vote') : matching;
  const otherItems = showOther ? matching.filter(item=>item.kind==='legal'||item.kind==='historical'||
    (item.kind==='correction'&&item.substantiveCorrection&&item.sources.length>0)) : [];
  const counts = weeklyNewsSummary(mainItems).counts;
  const [traceRequested,setTraceRequested]=useState(false);
  const traceEvents=useMemo(()=>traceRequested?[...new Map([...buildNews({votes,register,catalog,inventory,today,days:Math.floor((Date.parse(today)-Date.parse('2020-01-01'))/86_400_000)+1}),...news.items].map(item=>[item.id,item])).values()]:[],[traceRequested,votes,register,catalog,inventory,today,news.items]);
  const query = {
    days: days === defaultNewsPeriod ? '' : String(days), view, type: kind,
    q,topic,followed:followed?'1':'',on:eventDate??'',event:eventId,sinConsultar:onlyUnread?'1':'',
  };
  const pageQuery: Record<string,string> = Object.fromEntries((chronological
    ? showOther ? ['page',...otherKinds.map(value=>pageKeys[value])] : ['page']
    : newsKinds.map(value=>pageKeys[value])).map(key=>{
    // Old ?page= links paginated the selected feed; preserve that intent when type is explicit.
    const page = readPage(params.get(key) ?? (!chronological && kind && pageKeys[kind]===key ? params.get('page') : null));
    return [key,page > 1 ? String(page) : ''];
  }));
  const back = withParams(paths.news, {...query,...pageQuery});
  const pending = !onlyUnread && news.state === 'loading';
  const displayCount = (n: number) => pending ? '…' : formatNumber(n);
  const activeFilters=Boolean(q||topic||followed||kind||view||onlyUnread);
  const [returnId] = useState(()=>{ const saved = readReturn(); return saved?.path === back ? saved.id : undefined; });
  const [otherOpen,setOtherOpen]=useState(()=>Boolean(
    (returnId && !returnId.startsWith('vote:')) || otherKinds.some(value=>readPage(params.get(pageKeys[value]))>1),
  ));
  const restored=useRef(false);
  const rangeRef=useRef<HTMLParagraphElement>(null);
  const voteSummaryRef=useRef<HTMLElement>(null);
  const otherSummaryRef=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(pending||restored.current)return;
    try{
      const saved=readReturn();
      if(!saved||saved.path!==back){restored.current=true;return;}
      const frame=requestAnimationFrame(()=>{
        restored.current=true;
        try{sessionStorage.removeItem(scrollKey);}catch{/* restricted storage */}
        const card=[...document.querySelectorAll<HTMLElement>('[data-news-id]')].find(el=>el.dataset.newsId===saved.id);
        const y=card&&Number.isFinite(saved.offset)?window.scrollY+card.getBoundingClientRect().top-saved.offset!:saved.y;
        if(typeof y==='number'&&Number.isFinite(y))window.scrollTo({top:Math.max(0,y),behavior:'instant'});
      });
      return ()=>cancelAnimationFrame(frame);
    }catch{return;}
  },[back,pending]);
  const remember=(item:NewsItem,el:HTMLElement)=>{
    try{sessionStorage.setItem(scrollKey,JSON.stringify({path:back,y:window.scrollY,id:item.id,offset:el.getBoundingClientRect().top}));}catch{/* restricted storage */}
  };
  const dateLabel=(date:string)=>date===today?'Hoy':date===newsStart(today,2)?'Ayer':formatDate(date);
  const renderFeed = (value: NewsKind | 'all') => {
    const items = value === 'all' ? mainItems : matching.filter(item=>item.kind===value);
    const key = value === 'all' ? 'page' : pageKeys[value];
    const page = readPage(pageQuery[key] ?? null);
    const displayed = items.slice(0,page*pageSize);
    if (!displayed.length) return null;
    return <>
      <div className="news-chronology">{groupNews(displayed).map(([date,entries])=><section className="news-day" key={date} aria-label={'Novedades del '+formatDate(date)}>
        <h3 className="news-day-heading"><time dateTime={date}>{dateLabel(date)}</time></h3>
        <ul className="vote-list news-feed">{entries.map(item=>{
          const vote=item.voteId?voteById.get(item.voteId):undefined;
          const seen = Boolean(vote && unread.seen.has(vote.id));
          const isNew = Boolean(!seen && vote && (item.kind === 'vote' || item.kind === 'historical') && unread.unread.has(vote.id));
          const featured = chronological && !onlyUnread && item.kind === 'vote';
          const actions = !item.id.startsWith('unread:') && <><NewsTrace item={item} events={traceEvents} onOpen={()=>setTraceRequested(true)}/><NewsShare item={item}/></>;
          return <li key={item.id} className={featured ? 'news-vote-entry' : undefined} data-news-id={item.id} onClickCapture={event=>{
            if(event.target instanceof Element&&event.target.closest('h2 a'))remember(item,event.currentTarget);
          }}>{vote?<VoteCard vote={vote} news={item} newNewsEntry={isNew} seenNewsEntry={seen} compactNews={chronological} personal={personal} initiatives={inventory?.initiatives} legalItems={voteLegalStatus(vote,inventory,catalog)} href={withParams(votePath(vote.id),{volver:back})}/>:<StandaloneNewsCard item={item}/>}{featured ? <div className="news-vote-actions">{actions}</div> : actions}</li>;
        })}</ul>
      </section>)}</div>
      {(page>1 || items.length>displayed.length) && <div className="news-load-more">
        <p role="status" tabIndex={-1}>Mostrando {formatNumber(displayed.length)} de {formatNumber(items.length)}</p>
        {items.length>displayed.length && page<100 && <button className="button" type="button" onClick={event=>{
          const status = event.currentTarget.previousElementSibling;
          if(items.length<=(page+1)*pageSize && status instanceof HTMLElement) status.focus();
          replaceParams({...query,...pageQuery,[key]:String(page+1)});
        }}>{value === 'all' ? onlyUnread?'Ver más fichas':'Ver más votaciones' : loadLabels[value]}</button>}
      </div>}
    </>;
  };
  const renderOther = (value: typeof otherKinds[number]) => {
    const items = otherItems.filter(item=>item.kind===value);
    const key = pageKeys[value];
    const page = readPage(pageQuery[key] ?? null);
    const displayed = page===100 ? items : items.slice(0,page*otherPageSize);
    const count = formatNumber(items.length);
    return <>
      <ul className="news-other-list" role="list">{displayed.map(item=>{
        const vote = item.voteId ? voteById.get(item.voteId) : undefined;
        const copy = vote ? compactNewsCopy(item,[vote.identity??vote.id,vote.id,...vote.aliases],item.title,item.description) : item;
        const historic = value==='historical';
        const seen = Boolean(vote && unread.seen.has(vote.id));
        const isNew = Boolean(historic && !seen && vote && unread.unread.has(vote.id));
        const source = historic ? undefined : readableSourceUrls(item.sources).find(url=>!/(^|\.)senado\.es$/i.test(new URL(url).hostname));
        const href = historic && vote ? withParams(votePath(vote.id),{volver:back}) : newsEventPath(item);
        return <li key={item.id} data-news-id={item.id}>
          <div className="news-other-row">
            <a className="news-other-entry" href={href} onClick={event=>{
              const row = event.currentTarget.closest('li');
              if(historic && vote && row) remember(item,row);
            }}>
              <span className="news-other-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6"/></svg></span>
              <span className="news-other-copy">
                <strong>{copy.title}</strong>
                <span className="news-other-dates">
                  <span>{historic ? 'Añadida el ' : value==='correction' ? 'Corregida el ' : (item.milestone??'Hito documentado')+' · '}<time dateTime={item.date}>{shortDate(item.date)}</time></span>
                  {historic && vote && <span>Votada el <time dateTime={vote.date}>{shortDate(vote.date)}</time></span>}
                  {isNew && <span className="news-new-entry">Nueva</span>}
                  {historic && seen && <span className="news-seen-entry">Ya vista</span>}
                </span>
              </span>
              <svg className="news-other-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 6 6 6-6 6"/></svg>
            </a>
            {value==='correction' && <p className="news-other-description">{copy.description.replace(/^Mejora documental del Observatorio: /,'Se actualizó: ').replace(/ No implica un cambio legal nuevo\.$/,'')}</p>}
            {source && <a className="news-other-source" href={source}>Ver fuente oficial<span className="visually-hidden">: {copy.title}</span></a>}
          </div>
        </li>;
      })}</ul>
      {items.length>otherPageSize && <div className="news-other-more">
        <p className={displayed.length===items.length?'news-meta':'visually-hidden'} role="status" tabIndex={-1}>Mostrando {formatNumber(displayed.length)} de {count}</p>
        {displayed.length<items.length && page<100 && <button className="button" type="button" onClick={event=>{
          const status = event.currentTarget.previousElementSibling;
          const allPage = Math.min(100,Math.ceil(items.length/otherPageSize));
          if(status instanceof HTMLElement) status.focus();
          replaceParams({...query,...pageQuery,[key]:String(allPage)});
        }}>{'Ver '+(value==='legal'?'los ':'las ')+count+' '+otherLabels[value]}</button>}
      </div>}
    </>;
  };
  const total = visibleKinds.reduce<number>((sum,value)=>sum+counts[value],0);
  return <section className="shell page content-section section-screen news-page" data-news-state={news.state}>
    <SectionHero title="Novedades" kicker="Actualidad del Congreso" art="news"
      lines={['Lo nuevo.', 'Lo que cambia.']}
      description="Descubre las últimas votaciones y novedades y cómo pueden afectarte." />
    {eventId && <div className="news-shared-banner"><strong>Novedad compartida</strong><button className="button" type="button" onClick={()=>replaceParams({})}>Ver todas las novedades</button></div>}
    {!eventId && <div className="news-controls">
      {activeFilters && <a className="button" href={withParams(paths.news,{days:query.days})}>Ver todas las novedades</a>}
      {unread.unread.size>0 && <div className="news-unread-controls">
        <button type="button" className="button" onClick={()=>{(rangeRef.current??voteSummaryRef.current)?.focus();unread.markAll();}}>Marcar todas como consultadas</button>
      </div>}
      <p className={unread.unread.size>0||unread.partial?'news-meta':'visually-hidden'} role="status">{!unread.initialized ? 'La referencia inicial se establece al cargar el catálogo completo en línea.' :
        unread.unread.size === 0 && !unread.partial ? 'No tienes fichas nuevas sin consultar.' :
          (unread.partial ? 'Recuento parcial · ' : '') + formatNumber(unread.unread.size) + (unread.unread.size === 1 ? ' ficha nueva sin consultar.' : ' fichas nuevas sin consultar.')}</p>
      {!unread.persistent && <p className="vote-source-note">El navegador impide guardar este estado. Los cambios se mantienen solo en esta visita.</p>}
      {!showPeriods && <p ref={rangeRef} tabIndex={-1} className="news-meta news-date-range">{onlyUnread ? 'Todas las fichas pendientes de consultar, sin límite de fechas.' : <><time dateTime={start}>{shortDate(start)}</time>–<time dateTime={end}>{shortDate(end)}</time></>}</p>}
    </div>}
    {news.partial && !pending && <p className="vote-source-note">Cobertura parcial: pueden faltar novedades.</p>}
    {!total && !showPeriods && (pending ? <p role="status" className="vote-source-note">Cargando novedades…</p> : <EmptyState>
      <strong>{eventId?'Novedad compartida no disponible':onlyUnread && !unread.unread.size ? (unread.partial ? 'No hay fichas sin consultar en los datos disponibles' : 'Estás al día') : activeFilters?'No hay novedades con estos filtros':'No hay novedades registradas'}</strong>
      <p>{eventId?'El hecho puede haber sido corregido, retirado o no estar disponible en el corte actual.':'No se han registrado novedades que coincidan. Esto no descarta actividad parlamentaria.'}</p>
      <a className="button" href={paths.parliament}>Ver votaciones</a>
    </EmptyState>)}
    {(chronological || visibleKinds.includes('vote')) && <section aria-labelledby="news-latest-votes">
      <details className="right-disclosure news-feature" open>
        <summary ref={voteSummaryRef}><h2 id="news-latest-votes">{onlyUnread?'Fichas sin consultar':'Últimas votaciones'}</h2></summary>
        {showPeriods && <>
          <div className="news-periods" role="group" aria-label="Periodo de votación">
            {votingPeriods.map(period=><button key={period} className="button news-period-button" type="button" aria-pressed={days===period}
              onClick={()=>{if(days!==period)replaceParams({...query,days:period===defaultNewsPeriod?'':String(period)});}}>
              <span>Últimos <span className="news-period-duration">{period} días</span></span>
            </button>)}
          </div>
          <p className="news-selected-range" role="status" aria-atomic="true">
            Del <time dateTime={start}>{shortDate(start)}</time> al <time dateTime={end}>{shortDate(end)}</time>
          </p>
          {!pending && otherItems.length>0 && <button className="news-other-jump" type="button" aria-controls="news-other-panel" aria-expanded={otherOpen} onClick={()=>{
            setOtherOpen(true);
            otherSummaryRef.current?.focus({preventScroll:true});
            otherSummaryRef.current?.scrollIntoView({block:'start'});
          }}><span className="news-other-jump-label">Otros cambios</span>
            <span className="news-other-jump-count">{formatNumber(otherItems.length)}{news.partial ? ' · parcial' : ''}</span>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14m-5-5 5 5 5-5"/></svg>
          </button>}
          {pending ? <p className="vote-source-note" role="status">Cargando votaciones…</p> :
            !counts.vote && <div className="news-period-empty">
              <p><strong>No hay votaciones publicadas {q||topic||followed?'con estos criterios':'en este periodo'}.</strong> Esto no significa que el Congreso no haya votado.</p>
              <a className="button" href={paths.parliament}>Ver todas las votaciones</a>
            </div>}
        </>}
        {renderFeed(chronological?'all':'vote')}
      </details>
    </section>}
    {!chronological && visibleKinds.includes('legal') && (!eventId || total>0) && <section className="news-secondary" aria-labelledby="news-legal">
      <div className="news-feed-heading"><h2 id="news-legal">{kindHeadings.legal}</h2></div>
      {!eventId && <p className="news-meta">Publicaciones en el BOE, entradas en vigor y derogaciones documentadas.</p>}
      {renderFeed('legal')}
      {!counts.legal&&!pending&&<p className="vote-source-note">No hay cambios legales registrados con estos criterios.</p>}
    </section>}
    {(['historical','correction'] as const).filter(value=>!chronological&&visibleKinds.includes(value)&&(!eventId||total>0)).map(value=>
      <details className="right-disclosure news-secondary news-archive" key={value} open={kind===value||view==='archive'||(onlyUnread&&value==='historical'&&counts.historical>0)||Boolean(returnId&&matching.some(item=>item.id===returnId&&item.kind===value))||readPage(pageQuery[pageKeys[value]]??null)>1}>
        <summary><span>{kindHeadings[value]}</span><span className="news-section-count">{displayCount(counts[value])}</span></summary>
        <p className="vote-source-note">{value==='historical'?'Fichas de votaciones antiguas. No son votaciones celebradas ahora.':'Información documental actualizada. No implica cambios legales nuevos.'}</p>
        {renderFeed(value)}
        {!counts[value]&&!pending&&<p className="vote-source-note">No hay incorporaciones de este tipo con estos criterios.</p>}
      </details>)}
    {showOther && <details id="news-other-panel" className="right-disclosure news-other" open={otherOpen} onToggle={event=>{
      if(event.target===event.currentTarget)setOtherOpen(event.currentTarget.open);
    }}>
      <summary ref={otherSummaryRef}><h2>Otros cambios</h2></summary>
      <div className="news-other-body">
        {pending ? <p className="vote-source-note" role="status">Cargando otros cambios…</p> : otherItems.length===0 &&
          <p className="news-other-note">No hay otros cambios destacados publicados en este periodo.</p>}
        {otherKinds.map(value=>otherItems.some(item=>item.kind===value) && <section key={value} aria-labelledby={'news-other-'+value}>
          <h3 id={'news-other-'+value}>{value==='legal'?'Cambios legales documentados':value==='historical'?'Incorporaciones históricas':'Correcciones relevantes'}</h3>
          {value==='historical'&&<p className="news-meta">Votaciones antiguas añadidas al Observatorio.</p>}
          {value==='correction'&&<p className="news-meta">Aclaraciones del asunto, del texto votado o del recuento. No son cambios de ley.</p>}
          {renderOther(value)}
        </section>)}
        {news.partial && !pending && <p className="news-other-note">Pueden faltar incorporaciones o correcciones del historial.</p>}
        {matching.some(item=>item.kind==='correction') && <a className="news-other-history" href={withParams(paths.news,{days:query.days,type:'correction'})}>Ver todas las correcciones</a>}
      </div>
    </details>}
    <a className="news-sources-link" href={paths.sources}>Ver fuentes y cobertura</a>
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

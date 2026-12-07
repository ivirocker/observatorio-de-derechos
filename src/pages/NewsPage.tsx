import type { UnreadNews } from '../data/unread-news';
import { SectionHero } from '../components/SectionHero';
import type { DocumentedNews } from '../data/use-documented-news';
import { useEffect, useMemo, useRef, useState } from 'react';
import { voteTopicEntries, isVoteTopic } from '../../shared/model/vote-topics.ts';
import { newsPeriod, newsEventDate, newsEventPath, newsSearchIndex, filterNews, groupNews } from '../data/news-filters';
import { defaultNewsPeriod } from '../data/news-links';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { congressSourceKey } from '../../shared/data/congress-register.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { buildNews, newsStart, newsTypes, weeklyNewsSummary, type NewsKind, type NewsItem } from '../data/news';
import { madridDay } from '../data/recent-votes';
import { EmptyState } from '../components/Interface';
import { formatDate, formatNumber, shortDate } from '../design-system/format';
import { VoteCard, StandaloneNewsCard } from '../components/VoteCard';
import { voteLegalStatus } from '../data/vote-legal-status';
import type { PersonalLibrary } from '../data/personal-library';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';
import { NewsSourceStatus } from '../components/NewsSourceStatus';
import { relatedNews } from '../data/news-trace';

const pageSize = 5;
const periods = [7, 30, 90] as const;
type Period = typeof periods[number];
const newsKinds = ['vote', 'legal', 'historical', 'correction'] as const;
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


export default function NewsPage({ news, votes, register, checkedOn, catalog, inventory, params, personal, unread }: {
  news: DocumentedNews; votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; checkedOn?: string; catalog?: Catalog; inventory?: ParliamentaryInventory; params: URLSearchParams; personal: PersonalLibrary; unread: UnreadNews;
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
  const index = useMemo(()=>newsSearchIndex(feedItems,voteById,inventory?.initiatives??[]),[feedItems,voteById,inventory]);
  const matching = useMemo(()=>filterNews(index,q,topic,personal.library.topics,followed,eventId),[index,q,topic,personal.library.topics,followed,eventId]);
  const counts = weeklyNewsSummary(matching).counts;
  const [traceRequested,setTraceRequested]=useState(false);
  const traceEvents=useMemo(()=>traceRequested?[...new Map([...buildNews({votes,register,catalog,inventory,today,days:Math.floor((Date.parse(today)-Date.parse('2020-01-01'))/86_400_000)+1}),...news.items].map(item=>[item.id,item])).values()]:[],[traceRequested,votes,register,catalog,inventory,today,news.items]);
  const query = {
    days: days === defaultNewsPeriod ? '' : String(days), view, type: kind,
    q,topic,followed:followed?'1':'',on:eventDate??'',event:eventId,sinConsultar:onlyUnread?'1':'',
  };
  const pageQuery = Object.fromEntries(newsKinds.map(value=>{
    // Old ?page= links paginated the selected feed; preserve that intent when type is explicit.
    const key = pageKeys[value];
    const page = readPage(params.get(key) ?? (kind === value ? params.get('page') : null));
    return [key,page > 1 ? String(page) : ''];
  }));
  const change=(patch:Record<string,string>)=>replaceParams({...query,...patch});
  const back = withParams(paths.news, {...query,...pageQuery});
  const pending = !onlyUnread && news.state === 'loading';
  const displayCount = (n: number) => pending ? '…' : formatNumber(n);
  const activeFilters=Boolean(q||topic||followed||kind||view||onlyUnread);
  const [filtersOpen,setFiltersOpen]=useState(activeFilters);
  const searchInput=useRef<HTMLInputElement>(null);
  const onlyVoteWindow = !onlyUnread && !eventId && !q && !topic && !followed && visibleKinds.includes('vote') && !counts.vote;
  const fallback = useMemo(()=>{
    if (!onlyVoteWindow || pending) return [];
    // Only catalogue votes predating the interval. Do not surface future acts or historical additions as recent votes.
    const recent = votes.filter(vote=>vote.date < start)
      .sort((a,b)=>b.date.localeCompare(a.date)||citizenVoteTitle(a).localeCompare(citizenVoteTitle(b),'es')||a.id.localeCompare(b.id))
      .slice(0,pageSize);
    if (!recent.length) return [];
    const latest = recent[0]!.date;
    const earliest = recent.at(-1)!.date;
    return buildNews({votes:recent,register,today:latest,days:Math.round((Date.parse(latest)-Date.parse(earliest))/86_400_000)+1}).filter(item=>item.kind==='vote');
  },[onlyVoteWindow,pending,votes,register,start]);
  const [returnId] = useState(()=>{ const saved = readReturn(); return saved?.path === back ? saved.id : undefined; });
  const restored=useRef(false);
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
  const renderFeed = (value: NewsKind, previousVotes: readonly NewsItem[] = []) => {
    const items = matching.filter(item=>item.kind===value);
    const isFallback = previousVotes.length > 0;
    const key = pageKeys[value];
    const page = readPage(pageQuery[key] ?? null);
    const displayed = isFallback ? previousVotes : items.slice(0,page*pageSize);
    if (!displayed.length) return null;
    return <>
      <div className="news-chronology">{groupNews(displayed).map(([date,entries])=><section className="news-day" key={date} aria-label={'Novedades del '+formatDate(date)}>
        <h3 className="news-day-heading"><time dateTime={date}>{dateLabel(date)}</time></h3>
        <ul className="vote-list news-feed">{entries.map(item=>{
          const vote=item.voteId?voteById.get(item.voteId):undefined;
          const isNew = Boolean(vote && (item.kind === 'vote' || item.kind === 'historical') && unread.unread.has(vote.id));
          return <li key={item.id} data-news-id={item.id} onClickCapture={event=>{
            if(event.target instanceof Element&&event.target.closest('h2 a'))remember(item,event.currentTarget);
          }}>{vote?<VoteCard vote={vote} news={item} newNewsEntry={isNew} outsideNewsPeriod={isFallback} personal={personal} initiatives={inventory?.initiatives} legalItems={voteLegalStatus(vote,inventory,catalog)} href={withParams(votePath(vote.id),{volver:back})}/>:<StandaloneNewsCard item={item}/>}{!item.id.startsWith('unread:') && <><NewsTrace item={item} events={traceEvents} onOpen={()=>setTraceRequested(true)}/><NewsShare item={item}/></>}</li>;
        })}</ul>
      </section>)}</div>
      {!isFallback && (page>1 || items.length>displayed.length) && <div className="news-load-more">
        <p role="status" tabIndex={-1}>Mostrando {formatNumber(displayed.length)} de {formatNumber(items.length)}</p>
        {items.length>displayed.length && page<100 && <button className="button" type="button" onClick={event=>{
          const status = event.currentTarget.previousElementSibling;
          if(items.length<=(page+1)*pageSize && status instanceof HTMLElement) status.focus();
          replaceParams({...query,...pageQuery,[key]:String(page+1)});
        }}>{loadLabels[value]}</button>}
      </div>}
    </>;
  };
  const total = visibleKinds.reduce<number>((sum,value)=>sum+counts[value],0);
  return <section className="shell page content-section section-screen news-page" data-news-state={news.state}>
    <SectionHero title="Novedades" kicker="Actualidad del Congreso" art="news"
      lines={['Lo nuevo.', 'Lo que cambia.']}
      description="Descubre qué se ha votado y cómo puede afectarte."
      coverage={<><span>Registro parcial desde 2020.</span>{checkedOn && <span>Última consulta al Congreso: <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>.</span>}</>} />
    {eventId && <div className="news-shared-banner"><strong>Novedad compartida</strong><button className="button" type="button" onClick={()=>replaceParams({})}>Ver todas las novedades</button></div>}
    {visibleKinds.includes('vote') && <div className="news-feed-heading"><h2 id="news-latest-votes">Últimas votaciones</h2></div>}
    {!eventId && <div className="news-controls">
      <div className="news-unread-controls">
        <label><input type="checkbox" checked={onlyUnread} onChange={event=>change({sinConsultar:event.currentTarget.checked?'1':''})}/> Solo novedades sin consultar</label>
        <button type="button" className="button" aria-disabled={!unread.unread.size} onClick={()=>{if(unread.unread.size)unread.markAll();}}>Marcar todas como consultadas</button>
      </div>
      <p className="news-meta" role="status">{!unread.initialized ? 'La referencia inicial se establece al cargar el catálogo completo en línea.' :
        unread.unread.size === 0 && !unread.partial ? 'No tienes fichas nuevas sin consultar.' :
          (unread.partial ? 'Recuento parcial · ' : '') + formatNumber(unread.unread.size) + (unread.unread.size === 1 ? ' ficha nueva sin consultar.' : ' fichas nuevas sin consultar.')}</p>
      {!unread.persistent && <p className="vote-source-note">El navegador impide guardar este estado. Los cambios se mantienen solo en esta visita.</p>}
      <div className="news-toolbar">
        {!onlyUnread && <div className="news-periods" role="group" aria-label="Periodo de novedades">
          {periods.map(d => <button key={d} type="button" className="button" aria-pressed={days === d} onClick={() => change({days:d===defaultNewsPeriod?'':String(d)})}>{d} días</button>)}
        </div>}
        <details className="right-disclosure news-filter-panel" open={filtersOpen} onToggle={event=>setFiltersOpen(event.currentTarget.open)}>
          <summary>Buscar y filtrar{activeFilters && ' · activos'}</summary>
          <div className="news-filter-fields">
            <label className="field news-search"><span>Buscar novedades</span><input ref={searchInput} type="search" value={q} maxLength={180} placeholder="Título, tema o colectivo…" onChange={event=>change({q:event.currentTarget.value})}/></label>
            <div className="news-selects">
              <label className="field"><span>Tema</span><select aria-label="Tema" value={topic} onChange={event=>change({topic:event.currentTarget.value})}><option value="">Todos los temas</option>{voteTopicEntries.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
              <label className="field"><span>Tipo de novedad</span><select aria-label="Tipo de novedad" value={kind} onChange={event=>change({type:event.currentTarget.value,view:''})}><option value="">Todos los tipos</option>{newsKinds.map(id=><option key={id} value={id}>{newsTypes[id]} ({displayCount(counts[id])})</option>)}</select></label>
            </div>
            <div className="news-followed-controls">
              <label><input type="checkbox" checked={followed} onChange={event=>change({followed:event.currentTarget.checked?'1':''})}/> Solo mis temas ({personal.library.topics.length})</label>
              {topic&&topic!=='pendiente'&&<button type="button" className="button" aria-pressed={personal.library.topics.includes(topic)} onClick={()=>personal.toggleTopic(topic)}>{personal.library.topics.includes(topic)?'Dejar de seguir tema':'Seguir este tema'}</button>}
              <a href={paths.following}>Gestionar mis temas</a>
            </div>
            {followed&&!personal.library.topics.length&&<p className="vote-source-note">Aún no sigues ningún tema. Elige uno o desactiva este filtro.</p>}
            {activeFilters&&<button type="button" className="button news-reset" onClick={()=>{searchInput.current?.focus();change({q:'',topic:'',type:'',followed:'',view:'',sinConsultar:''});}}>Restablecer filtros</button>}
          </div>
        </details>
      </div>
      <p className="news-meta">{onlyUnread ? 'Todas las fichas pendientes de consultar, sin límite de fechas.' : <><time dateTime={start}>{shortDate(start)}</time>–<time dateTime={end}>{shortDate(end)}</time> · hora de Madrid</>}</p>
    </div>}
    {news.partial && !pending && <p className="vote-source-note">Cobertura parcial: pueden faltar novedades.</p>}
    {(!total && !fallback.length) && (pending ? <p role="status" className="vote-source-note">Cargando novedades…</p> : (eventId || activeFilters || !visibleKinds.includes('vote') || !votes.length) && <EmptyState>
      <strong>{eventId?'Novedad compartida no disponible':onlyUnread && !unread.unread.size ? (unread.partial ? 'No hay fichas sin consultar en los datos disponibles' : 'Estás al día') : activeFilters?'No hay novedades con estos filtros':'No hay novedades registradas'}</strong>
      <p>{eventId?'El hecho puede haber sido corregido, retirado o no estar disponible en el corte actual.':'No se han registrado novedades que coincidan. Esto no descarta actividad parlamentaria.'}</p>
      <div className="actions">{activeFilters&&!eventId&&<button type="button" className="button" onClick={()=>change({q:'',topic:'',type:'',followed:'',view:'',sinConsultar:''})}>Quitar filtros</button>}<a className="button" href={paths.parliament}>Ver votaciones</a></div>
    </EmptyState>)}
    {visibleKinds.includes('vote') && <section className="news-feature" aria-labelledby="news-latest-votes">
      {!onlyUnread&&!counts.vote&&!pending&&!eventId&&Boolean(fallback.length || total || (!activeFilters && votes.length))&&<p className="news-fallback-note">
        No hay votaciones registradas {activeFilters && !fallback.length ? 'con estos filtros' : 'en este periodo'}. {fallback.length>0&&<strong>Mostramos las últimas disponibles.</strong>}
      </p>}
      {renderFeed('vote',fallback)}
      {fallback.length>0&&<a className="button" href={paths.parliament}>Ver todas las votaciones</a>}
    </section>}
    {visibleKinds.includes('legal') && (!eventId || total>0) && <section className="news-secondary" aria-labelledby="news-legal">
      <div className="news-feed-heading"><h2 id="news-legal">{kindHeadings.legal}</h2></div>
      {!eventId && <p className="news-meta">Publicaciones en el BOE, entradas en vigor y derogaciones documentadas.</p>}
      {renderFeed('legal')}
      {!counts.legal&&!pending&&<p className="vote-source-note">No hay cambios legales registrados con estos criterios.</p>}
    </section>}
    {(['historical','correction'] as const).filter(value=>visibleKinds.includes(value)&&(!eventId||total>0)).map(value=>
      <details className="right-disclosure news-secondary news-archive" key={value} open={kind===value||view==='archive'||(onlyUnread&&value==='historical'&&counts.historical>0)||Boolean(returnId&&matching.some(item=>item.id===returnId&&item.kind===value))||readPage(pageQuery[pageKeys[value]]??null)>1}>
        <summary><span>{kindHeadings[value]}</span><span className="news-section-count">{displayCount(counts[value])}</span></summary>
        <p className="vote-source-note">{value==='historical'?'Fichas de votaciones antiguas. No son votaciones celebradas ahora.':'Información documental actualizada. No implica cambios legales nuevos.'}</p>
        {renderFeed(value)}
        {!counts[value]&&!pending&&<p className="vote-source-note">No hay incorporaciones de este tipo con estos criterios.</p>}
      </details>)}
    <details className="right-disclosure news-monitoring">
      <summary>Actividad, cobertura y calidad de los datos</summary>
      {register && <section className="news-weekly-summary news-period-summary" aria-label="Actividad de la última fecha de consulta">
        <h2>Última actividad registrada</h2>
        <p className="news-meta">{formatDate(lastDay)} · acumulado del día</p>
        <dl className="news-status-grid">
          <div><dt>Votaciones incorporadas al registro</dt><dd>{formatNumber(lastUpdates.records)}</dd></div>
          <div><dt>Votaciones incorporadas con ficha pública</dt><dd>{formatNumber(lastUpdates.additions)}</dd></div>
          <div><dt>Fichas con mejoras documentales</dt><dd>{formatNumber(lastUpdates.improvements)}</dd></div>
        </dl>
        <p className="vote-source-note">La fecha de incorporación corresponde al registro oficial, no necesariamente a la primera publicación de la ficha. Las mejoras no son nuevas leyes.</p>
      </section>}
      <NewsSourceStatus votes={votes} partial={!register||!catalog||!inventory} checkedOn={checkedOn} legalReviewedOn={catalog?.manifest.reviewedOn} inventoryReviewedOn={inventory?.reviewedOn} historyState={news.state}/>
      <details className="right-disclosure news-data-notes">
        <summary>Cómo obtenemos esta información</summary>
        <p>Las votaciones se fechan el día en que se celebraron. Las fichas históricas se muestran por su primera incorporación acreditada, al menos siete días después de la votación, no por la fecha de consulta. Si ambas fechas entran en el periodo, son dos hechos distintos. «Nueva» indica una identidad de ficha que no estaba en tu referencia local y que todavía no has abierto. Una incorporación al registro no prueba cuándo se publicó por primera vez la ficha en la app. Las correcciones de una ficha ya conocida no reactivan la etiqueta. Los hitos legales se fechan por hechos acreditados del BOE y las correcciones por su registro documental.</p>
        <p>Solo incluimos hechos relacionados con las votaciones del Congreso presentes en el catálogo, no noticias de prensa ni toda la actividad legislativa. Una novedad puede tener varios hitos. El resumen cuenta hechos, no leyes distintas ni mejoras de derechos.</p>
        {pending && <p>Consultando el historial editorial…</p>}{news.state === 'partial' && <p>Historial editorial incompleto o no disponible. Las correcciones antiguas pueden faltar.</p>}{!register && <p>Registro automático no disponible: las incorporaciones históricas pueden faltar.</p>}
      </details>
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

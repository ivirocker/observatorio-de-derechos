import { useEffect, useMemo, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { CongressVote } from '../data/congress-votes';
import { buildNews, newsStart, newsTypes, type NewsKind } from '../data/news';
import { madridDay } from '../data/recent-votes';
import { readEditorialHistory, type HistoryEntry } from '../data/editorial-history';
import { EmptyState } from '../components/Interface';
import { formatDate, formatNumber } from '../design-system/format';
import { sourceLabel } from '../data/readable-sources';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 20;
export default function NewsPage({ votes, register, checkedOn, catalog, inventory, params }: {
  votes: readonly CongressVote[]; register?: readonly CongressRegisterVote[]; checkedOn?: string; catalog?: Catalog; inventory?: ParliamentaryInventory; params: URLSearchParams;
}) {
  const today = madridDay();
  const period = params.get('days');
  const days = period === '30' ? 30 : period === '90' ? 90 : 7;
  const requested = params.get('type') ?? '';
  const kind = Object.hasOwn(newsTypes,requested) ? requested as NewsKind : '';
  const [history,setHistory] = useState<{ editions: HistoryEntry[]; state: 'loading'|'ready'|'partial' }>({editions:[],state:'loading'});
  const start = newsStart(today,days);
  useEffect(()=>{
    const abort = new AbortController();
    const active = catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [];
    setHistory({editions:active,state:catalog ? 'loading':'partial'});
    if (catalog) void readEditorialHistory(catalog,async path=>{
      const response = await fetch(import.meta.env.BASE_URL+'data/'+path,{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(8000)]),cache:'no-cache'});
      if (!response.ok) throw new Error('Historial no disponible');
      return response.json();
    },start).then(editions=>{if(!abort.signal.aborted)setHistory({editions,state:'ready'});},()=>{if(!abort.signal.aborted)setHistory({editions:active,state:'partial'});});
    return ()=>abort.abort();
  },[catalog,start]);
  const all = useMemo(()=>buildNews({votes,register,catalog,inventory,editions:history.editions,today,days}),[votes,register,catalog,inventory,history.editions,today,days]);
  const items = kind ? all.filter(item=>item.kind===kind) : all;
  const pageCount = Math.max(1,Math.ceil(items.length/pageSize));
  const requestedPage = Number(params.get('page') ?? '1');
  const currentPage = Number.isSafeInteger(requestedPage)&&requestedPage>0?Math.min(requestedPage,pageCount):1;
  const set = (key:string,value:string)=>replaceParams({days:days===7?'':String(days),type:kind,[key]:value,page:key==='page'?value:''});
  const back = withParams(paths.news,{days:days===7?'':String(days),type:kind,page:currentPage>1?String(currentPage):''});
  return <section className="shell page content-section news-page">
    <a className="breadcrumb" href={paths.parliament} aria-label="Volver a las votaciones">Volver a las votaciones</a>
    <header className="vote-index-header"><h1>Noticias y novedades</h1><p className="lead">Qué ha ocurrido y qué se ha incorporado al Observatorio.</p>
      <p className="vote-coverage">Congreso y normas vinculadas. Cobertura parcial desde 2020.{checkedOn && <> Última consulta automática: <time dateTime={checkedOn}>{formatDate(checkedOn)}</time>.</>}</p></header>
    <div className="news-controls">
      <label className="field"><span>Periodo de novedades</span><select value={String(days)} onChange={event=>set('days',event.target.value)}><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="90">Últimos 90 días</option></select></label>
      <p className="vote-source-note">Del {formatDate(start)} al {formatDate(today)}, ambos incluidos (hora de Madrid).</p>
      <div className="news-types" role="group" aria-label="Tipo de novedad">
        <button type="button" className="button" aria-pressed={!kind} onClick={()=>set('type','')}><strong>{formatNumber(all.length)}</strong>Todas</button>
        {Object.entries(newsTypes).map(([id,label])=><button type="button" className="button" key={id} aria-pressed={kind===id} onClick={()=>set('type',kind===id?'':id)}><strong>{formatNumber(all.filter(item=>item.kind===id).length)}</strong>{label}</button>)}
      </div>
    </div>
    <p role="status">{formatNumber(items.length)} {items.length===1?'novedad documentada':'novedades documentadas'}</p>
    {items.length ? <ul className="news-feed">{items.slice((currentPage-1)*pageSize,currentPage*pageSize).map(item=><li key={item.id}>
      <div className="news-meta"><span className="news-kind">{newsTypes[item.kind]}</span><time dateTime={item.date}>{formatDate(item.date)}</time></div>
      <h2>{item.voteId?<a href={withParams(votePath(item.voteId),{volver:back})}>{item.title}</a>:item.title}</h2><p>{item.description}</p>
      {item.sources.length>0 && <details className="right-disclosure"><summary>Fuentes oficiales</summary><ul className="news-source-list">{item.sources.map((url,index)=><li key={url}><a href={url}>{sourceLabel(url)} · {index+1}</a></li>)}</ul></details>}
    </li>)}</ul>:<EmptyState>No hay novedades documentadas de este tipo en el periodo elegido. Esto no significa que no haya habido actividad parlamentaria. Amplía el periodo o consulta todas las votaciones.</EmptyState>}
    {pageCount>1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de novedades"><button type="button" className="button" disabled={currentPage===1} onClick={()=>set('page',String(currentPage-1))}>Anterior</button><span>Página {currentPage} de {pageCount}</span><button type="button" className="button" disabled={currentPage===pageCount} onClick={()=>set('page',String(currentPage+1))}>Siguiente</button></div>}
    <div className="news-data-notes"><h2>Cómo se construyen las novedades</h2><p>Una votación reciente se fecha por su celebración. Las incorporaciones históricas requieren fecha registrada de primera inclusión en el registro; no se utiliza la fecha de consulta. Las fichas anteriores sin esa fecha quedan fuera de ese apartado. Los cambios jurídicos se fechan por hitos acreditados del BOE y las correcciones por su registro documental.</p>
      <p>Solo se incluyen hechos vinculados a votaciones del Congreso presentes en el catálogo, no noticias de prensa ni toda la actividad legislativa. Una novedad puede tener varios hitos distintos.</p>
      {history.state==='loading'&&<p>Consultando el historial editorial…</p>}{history.state==='partial'&&<p>Historial editorial incompleto o no disponible. Las correcciones antiguas pueden faltar.</p>}{!register&&<p>Registro automático no disponible: las incorporaciones históricas pueden faltar.</p>}
    </div>
  </section>;
}

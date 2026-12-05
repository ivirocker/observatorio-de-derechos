import { useEffect, useMemo, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { HistoryEntry } from './editorial-history';
import type { buildNews } from './news';
import { newsStart } from './news-links';

type Input = Omit<Parameters<typeof buildNews>[0], 'editions'> & { end?: string };
// Archived version paths are immutable. Cache bounded raw responses locally and validate again on every read.
const archiveResponses = new Map<string,unknown>();
const archiveCacheName='observatorio-news-archive-v1';
async function readArchive(path:string,signal:AbortSignal){
  signal.throwIfAborted();
  if(archiveResponses.has(path))return archiveResponses.get(path);
  const url=new URL(import.meta.env.BASE_URL+'data/'+path,location.origin).href;
  let cache:Cache|undefined;
  try{cache=await caches.open(archiveCacheName);}catch{/* unavailable storage */}
  signal.throwIfAborted();
  let response:Response|undefined;
  try{response=await cache?.match(url);}catch{/* unavailable storage */}
  if(!response){
    response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(8000)]),cache:'no-cache'});
    if(!response.ok)throw new Error('Historial no disponible');
    if(cache){try{const keys=await cache.keys();for(const key of keys.slice(0,Math.max(0,keys.length-99)))await cache.delete(key);await cache.put(url,response.clone());}catch{/* unavailable storage */}}
  }
  const value:unknown=await response.json();
  signal.throwIfAborted();
  if(archiveResponses.size>=100)archiveResponses.delete(archiveResponses.keys().next().value!);
  archiveResponses.set(path,value);
  return value;
}
type NewsBuilder = typeof buildNews;
export function useDocumentedNews(input: Input) {
  const { votes, register, catalog, inventory, today, days, end = today } = input;
  const [builder,setBuilder]=useState<NewsBuilder>();
  const [builderFailed,setBuilderFailed]=useState(false);
  useEffect(()=>{
    let active=true;
    void import('./news').then(module=>{if(active)setBuilder(()=>module.buildNews);},()=>{if(active)setBuilderFailed(true);});
    return ()=>{active=false;};
  },[]);
  // Always load at least one week, even when a later caller uses a shorter period.
  const start = [newsStart(today,7),newsStart(end,days)].sort()[0]!;
  const [history,setHistory] = useState<{ catalog?: Catalog; start?: string; editions: HistoryEntry[]; state: 'loading'|'ready'|'partial' }>({editions:[],state:'loading'});
  useEffect(()=>{
    const abort = new AbortController();
    const active = catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [];
    setHistory({catalog,start,editions:active,state:catalog ? 'loading':'partial'});
    if (catalog) void import('./editorial-history').then(({readEditorialHistory})=>readEditorialHistory(catalog,path=>readArchive(path,abort.signal),start)).then(editions=>{if(!abort.signal.aborted)setHistory({catalog,start,editions,state:'ready'});},()=>{if(!abort.signal.aborted){archiveResponses.clear();if(typeof caches!=='undefined')void caches.delete(archiveCacheName).catch(()=>undefined);setHistory({catalog,start,editions:active,state:'partial'});}});
    return ()=>abort.abort();
  },[catalog,start]);
  const current = history.catalog === catalog && history.start === start;
  const editions = useMemo(()=>current ? history.editions : catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [],[current,history.editions,catalog]);
  const items = useMemo(()=>builder?.({votes,register,catalog,inventory,editions,today:end,days})??[],[builder,votes,register,catalog,inventory,editions,end,days]);
  const week = useMemo(()=>builder?.({votes,register,catalog,inventory,editions,today,days:7})??[],[builder,votes,register,catalog,inventory,editions,today]);
  const state:'loading'|'ready'|'partial'=builderFailed?'partial':!builder||!current?'loading':history.state;
  return {items,week,state,partial: builderFailed || !register || !catalog || !inventory || (current && history.state==='partial')};
}

export type DocumentedNews = ReturnType<typeof useDocumentedNews>;

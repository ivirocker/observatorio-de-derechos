import { useEffect, useMemo, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { HistoryEntry } from './editorial-history';
import type { buildNews } from './news';
import { newsStart } from './news-links';

type Input = Omit<Parameters<typeof buildNews>[0], 'editions'> & { end?: string };
// Archived version paths are immutable. Reuse responses in this session; clear on validation failure.
const archiveResponses = new Map<string,unknown>();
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
    if (catalog) void import('./editorial-history').then(({readEditorialHistory})=>readEditorialHistory(catalog,async path=>{
      if (archiveResponses.has(path)) return archiveResponses.get(path);
      const response = await fetch(import.meta.env.BASE_URL+'data/'+path,{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(8000)]),cache:'no-cache'});
      if (!response.ok) throw new Error('Historial no disponible');
      const value:unknown = await response.json();
      if(archiveResponses.size>=100)archiveResponses.delete(archiveResponses.keys().next().value!);
      archiveResponses.set(path,value);
      return value;
    },start)).then(editions=>{if(!abort.signal.aborted)setHistory({catalog,start,editions,state:'ready'});},()=>{if(!abort.signal.aborted){archiveResponses.clear();setHistory({catalog,start,editions:active,state:'partial'});}});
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

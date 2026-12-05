import { useEffect, useMemo, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { readEditorialHistory, type HistoryEntry } from './editorial-history';
import { buildNews, newsStart } from './news';

type Input = Omit<Parameters<typeof buildNews>[0], 'editions'>;
export function useDocumentedNews(input: Input) {
  const { votes, register, catalog, inventory, today, days } = input;
  // Always load at least one week, even when a later caller uses a shorter period.
  const start = newsStart(today, Math.max(7,days));
  const [history,setHistory] = useState<{ catalog?: Catalog; start?: string; editions: HistoryEntry[]; state: 'loading'|'ready'|'partial' }>({editions:[],state:'loading'});
  useEffect(()=>{
    const abort = new AbortController();
    const active = catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [];
    setHistory({catalog,start,editions:active,state:catalog ? 'loading':'partial'});
    if (catalog) void readEditorialHistory(catalog,async path=>{
      const response = await fetch(import.meta.env.BASE_URL+'data/'+path,{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(8000)]),cache:'no-cache'});
      if (!response.ok) throw new Error('Historial no disponible');
      return response.json();
    },start).then(editions=>{if(!abort.signal.aborted)setHistory({catalog,start,editions,state:'ready'});},()=>{if(!abort.signal.aborted)setHistory({catalog,start,editions:active,state:'partial'});});
    return ()=>abort.abort();
  },[catalog,start]);
  const current = history.catalog === catalog && history.start === start;
  const editions = useMemo(()=>current ? history.editions : catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [],[current,history.editions,catalog]);
  const items = useMemo(()=>buildNews({votes,register,catalog,inventory,editions,today,days}),[votes,register,catalog,inventory,editions,today,days]);
  const week = useMemo(()=>buildNews({votes,register,catalog,inventory,editions,today,days:7}),[votes,register,catalog,inventory,editions,today]);
  return {items,week,state:current?history.state:'loading',partial: !register || !catalog || !inventory || (current && history.state==='partial')};
}

import { useEffect, useMemo, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { HistoryEntry } from './editorial-history';
import type { buildNews } from './news';
import { newsStart } from './news-links';

type Input = Omit<Parameters<typeof buildNews>[0], 'editions'> & { end?: string; enabled: boolean };
// Archived version paths are immutable. Cache bounded raw responses locally and validate again on every read.
const archiveResponses = new Map<string,unknown>();
const archiveCacheName='observatorio-news-archive-v1';
function archiveUrl(path: string) {
  return new URL(import.meta.env.BASE_URL + 'data/' + path, location.origin).href;
}

async function invalidateArchive(path: string) {
  archiveResponses.delete(path);
  try { await (await caches.open(archiveCacheName)).delete(archiveUrl(path)); }
  catch { /* Almacenamiento local no disponible. */ }
}

async function readArchive(path: string, signal: AbortSignal) {
  signal.throwIfAborted();
  if (archiveResponses.has(path)) return archiveResponses.get(path);
  const url = archiveUrl(path);
  let cache: Cache | undefined;
  try { cache = await caches.open(archiveCacheName); } catch { /* Almacenamiento local no disponible. */ }
  signal.throwIfAborted();
  let response: Response | undefined;
  try { response = await cache?.match(url); } catch { /* Almacenamiento local no disponible. */ }
  const fromCache = Boolean(response);
  if (!response) {
    response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]), cache: 'no-cache' });
    if (!response.ok) throw new Error('Historial no disponible');
  }
  const cacheable = fromCache ? undefined : response.clone();
  let value: unknown;
  try { value = await response.json(); }
  catch (error) {
    signal.throwIfAborted();
    if (fromCache && error instanceof SyntaxError) await invalidateArchive(path);
    throw error;
  }
  signal.throwIfAborted();
  if (cache && cacheable) {
    try {
      const keys = await cache.keys();
      for (const key of keys.slice(0, Math.max(0, keys.length - 99))) await cache.delete(key);
      await cache.put(url, cacheable);
    } catch { /* Almacenamiento local no disponible. */ }
  }
  signal.throwIfAborted();
  if (archiveResponses.size >= 100) {
    const oldest = archiveResponses.keys().next();
    if (!oldest.done) archiveResponses.delete(oldest.value);
  }
  archiveResponses.set(path, value);
  return value;
}
type NewsBuilder = typeof buildNews;
export function useDocumentedNews(input: Input) {
  const { votes, register, catalog, inventory, today, days, end = today, enabled } = input;
  const [builder,setBuilder]=useState<NewsBuilder>();
  const [builderFailed,setBuilderFailed]=useState(false);
  useEffect(()=>{
    if (!enabled) return;
    let active=true;
    void import('./news').then(module=>{if(active)setBuilder(()=>module.buildNews);},()=>{if(active)setBuilderFailed(true);});
    return ()=>{active=false;};
  },[enabled]);
  const start = newsStart(end,days);
  const [history,setHistory] = useState<{ catalog?: Catalog; start?: string; editions: HistoryEntry[]; state: 'loading'|'ready'|'partial' }>({editions:[],state:'loading'});
  useEffect(()=>{
    if (!enabled) return;
    const abort = new AbortController();
    const active = catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [];
    setHistory({catalog,start,editions:active,state:catalog ? 'loading':'partial'});
    if (catalog) void (async () => {
      try {
        const { readEditorialHistory, InvalidArchiveFile } = await import('./editorial-history');
        try {
          const editions = await readEditorialHistory(catalog, path => readArchive(path, abort.signal), start);
          if (!abort.signal.aborted) setHistory({ catalog, start, editions, state: 'ready' });
        } catch (error) {
          // A temporary network error does not invalidate the other immutable editions.
          if (!abort.signal.aborted && error instanceof InvalidArchiveFile) await invalidateArchive(error.path);
          throw error;
        }
      } catch {
        if (!abort.signal.aborted) setHistory({ catalog, start, editions: active, state: 'partial' });
      }
    })();
    return ()=>abort.abort();
  },[catalog,enabled,start]);
  const current = history.catalog === catalog && history.start === start;
  const editions = useMemo(()=>current ? history.editions : catalog?.history ? [{version:catalog.manifest.dataVersion,...catalog.history}] : [],[current,history.editions,catalog]);
  const items = useMemo(()=>builder?.({votes,register,catalog,inventory,editions,today:end,days})??[],[builder,votes,register,catalog,inventory,editions,end,days]);
  const state:'loading'|'ready'|'partial'=builderFailed?'partial':!builder||!current?'loading':history.state;
  return {items,state,partial: builderFailed || !register || !catalog || !inventory || (current && history.state==='partial')};
}

export type DocumentedNews = ReturnType<typeof useDocumentedNews>;

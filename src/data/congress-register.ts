import { useEffect, useState } from 'react';
import { congressYearMaxBytes, readCongressRegister } from '../../shared/data/congress-register.ts';

type Register = Awaited<ReturnType<typeof readCongressRegister>>;
const copyPath = new URL(import.meta.env.BASE_URL + 'data/congress/index.json', location.origin);
const maxAge = 7 * 86_400_000;

type RegisterResult = { data: Register; source: 'network' | 'copy'; at: number } |
  { data?: undefined; source: 'unavailable' };
const validTime = (at: number) => Number.isFinite(at) && at <= Date.now() && Date.now() - at < maxAge;
async function load(): Promise<RegisterResult> {
  let cache: Cache | undefined;
  try { cache = await globalThis.caches?.open('observatorio-congress-v1'); } catch { /* Almacenamiento opcional. */ }
  try {
    const bodies: Record<string, string> = {};
    const register = await readCongressRegister(async (path) => {
      const response = await fetch(import.meta.env.BASE_URL + 'data/' + path,
        { cache: 'no-cache', signal: AbortSignal.timeout(8_000) });
      if (!response.ok || Number(response.headers.get('content-length')) > congressYearMaxBytes) throw new Error('Registro no disponible.');
      const body = await response.text();
      if (body.length > congressYearMaxBytes) throw new Error('Archivo anual demasiado grande.');
      bodies[path] = body;
      return body;
    });
    const at = Date.now();
    if (cache) await cache.put(copyPath, new Response(JSON.stringify({ at, bodies }))).catch(() => undefined);
    return { data: register, source: 'network', at };
  } catch {
    try {
      const copy = await (await cache?.match(copyPath))?.json() as { at: number; bodies: Record<string, string> } | undefined;
      if (!copy || !validTime(copy.at)) return { source: 'unavailable' };
      const data = await readCongressRegister(async (path) => {
        const body = copy.bodies[path];
        if (typeof body !== 'string' || body.length > congressYearMaxBytes) throw new Error('Copia incompleta.');
        return body;
      });
      return { data, source: 'copy', at: copy.at };
    } catch { return { source: 'unavailable' }; }
  }
}

export function useCongressRegister(attempt = 0) {
  const [settled, setSettled] = useState<{ result: RegisterResult; attempt: number }>();
  useEffect(() => {
    let active = true;
    let pending = false;
    let reconnectPending = false;
    const refresh = async () => {
      if (!active || pending) return;
      pending = true;
      try {
        const loaded = await load();
        if (active) setSettled(previous => ({
          attempt,
          result: loaded.source !== 'network' && previous?.result.data && validTime(previous.result.at) &&
            (!loaded.data || previous.result.at > loaded.at)
            ? { ...previous.result, source: 'copy' } : loaded,
        }));
      } finally {
        pending = false;
        if (active && reconnectPending) {
          reconnectPending = false;
          void refresh();
        }
      }
    };
    const interval = window.setInterval(() => {
      if (navigator.onLine && document.visibilityState === 'visible') void refresh();
    }, 60 * 60 * 1000);
    void refresh();
    const reconnect = () => {
      if (pending) reconnectPending = true;
      else void refresh();
    };
    window.addEventListener('online', reconnect);
    return () => {
      active = false;
      window.removeEventListener('online', reconnect);
      window.clearInterval(interval);
    };
  }, [attempt]);
  return {
    data: settled?.result.data, source: settled?.result.source,
    loading: !settled, refreshing: Boolean(settled && settled.attempt !== attempt),
  };
}

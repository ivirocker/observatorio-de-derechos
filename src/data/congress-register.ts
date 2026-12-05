import { useEffect, useState } from 'react';
import { congressYearMaxBytes, readCongressRegister } from '../../shared/data/congress-register.ts';

type Register = Awaited<ReturnType<typeof readCongressRegister>>;
const copyPath = new URL(import.meta.env.BASE_URL + 'data/congress/index.json', location.origin);
const maxAge = 7 * 86_400_000;

type RegisterResult = { data?: Register; source: 'network' | 'copy' | 'unavailable' };
async function load(): Promise<RegisterResult> {
  const cache = await globalThis.caches?.open('observatorio-congress-v1').catch(() => undefined);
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
    if (cache) await cache.put(copyPath, new Response(JSON.stringify({ at: Date.now(), bodies }))).catch(() => undefined);
    return { data: register, source: 'network' };
  } catch {
    try {
      const copy = await (await cache?.match(copyPath))?.json() as { at: number; bodies: Record<string, string> } | undefined;
      if (!copy || !Number.isFinite(copy.at) || copy.at > Date.now() || Date.now() - copy.at >= maxAge) return { source: 'unavailable' };
      const data = await readCongressRegister(async (path) => {
        const body = copy.bodies[path];
        if (typeof body !== 'string' || body.length > congressYearMaxBytes) throw new Error('Copia incompleta.');
        return body;
      });
      return { data, source: 'copy' };
    } catch { return { source: 'unavailable' }; }
  }
}

export function useCongressRegister() {
  const [result, setResult] = useState<{ loading: boolean; data?: Register; source?: RegisterResult['source'] }>({ loading: true });
  useEffect(() => {
    let active = true;
    let pending = false;
    const refresh = async () => {
      if (pending) return;
      pending = true;
      try {
        const loaded = await load();
        if (active) setResult({ loading: false, ...loaded });
      } finally { pending = false; }
    };
    const interval = window.setInterval(() => {
      if (navigator.onLine && document.visibilityState === 'visible') void refresh();
    }, 60 * 60 * 1000);
    void refresh();
    window.addEventListener('online', refresh);
    return () => {
      active = false;
      window.removeEventListener('online', refresh);
      window.clearInterval(interval);
    };
  }, []);
  return result;
}

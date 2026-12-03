import type { Catalog } from '../../shared/model/catalog.ts';
import { catalogTransport } from '../../shared/data/catalog-manifest.ts';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCatalogCopy, saveCatalogCopy } from './catalog-copy';

const scope = import.meta.env.BASE_URL;

export type CatalogResult = { status: 'ready'; catalog: Catalog; source: 'network' | 'copy'; syncedAt: number; offlineAvailable: boolean } |
  { status: 'failed' | 'expired' };

async function matchesHash(data: string, hash: string): Promise<boolean> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('') === hash;
}

export async function loadCatalog(signal: AbortSignal): Promise<CatalogResult> {
  const requestedAt = Date.now();
  const stored = readCatalogCopy(scope, requestedAt).catch(() => undefined);
  if (navigator.onLine) {
    const files: Record<string, unknown> = {};
    const network = AbortSignal.any([signal, AbortSignal.timeout(8_000)]);
    async function fetchPart(path: string) {
      const response = await fetch(scope + 'data/' + path, { signal: network, cache: 'no-store' });
      if (!response.ok) throw new Error('No se pudo leer el catálogo.');
      return response;
    }
    try {
      const { manifest, hashes } = catalogTransport(await (await fetchPart('manifest.json')).json());
      files['manifest.json'] = manifest;
      const copy = await stored;
      const cached = new Map<string, unknown>();
      if (copy && copy !== 'expired') {
        for (const [path, hash] of Object.entries(copy.hashes ?? {})) {
          if (Object.hasOwn(copy.files, path)) cached.set(hash, copy.files[path]);
        }
      }
      const catalog = await readCatalog(async (path) => {
        if (path === 'manifest.json') return manifest;
        const hash = hashes?.[path];
        const previous = hash ? cached.get(hash) : undefined;
        if (hash && previous !== undefined && await matchesHash(JSON.stringify(previous), hash)) return files[path] = previous;
        const body = await (await fetchPart(path)).text();
        if (hash && !await matchesHash(body, hash)) throw new Error('El fragmento no coincide con el corte publicado.');
        return files[path] = JSON.parse(body) as unknown;
      });
      signal.throwIfAborted();
      const syncedAt = Date.now();
      const offlineAvailable = await saveCatalogCopy(scope, { files, hashes, syncedAt, requestedAt }).then(() => true, () => false);
      signal.throwIfAborted();
      return { status: 'ready', catalog, source: 'network', syncedAt, offlineAvailable };
    } catch {
      signal.throwIfAborted();
    }
  }
  try {
    const copy = await stored;
    signal.throwIfAborted();
    if (copy === 'expired') return { status: 'expired' };
    if (copy) {
      const catalog = await readCatalog(async (path) => copy.files[path]);
      return { status: 'ready', catalog, source: 'copy', syncedAt: copy.syncedAt, offlineAvailable: true };
    }
  } catch { /* Una copia ausente o dañada necesita una sincronización. */ }
  return { status: 'failed' };
}

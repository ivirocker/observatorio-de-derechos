import type { Catalog } from '../../shared/model/catalog.ts';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCatalogCopy, saveCatalogCopy } from './catalog-copy';

const scope = import.meta.env.BASE_URL;

export type CatalogResult = { status: 'ready'; catalog: Catalog; source: 'network' | 'copy'; syncedAt: number } |
  { status: 'failed' | 'expired' };

export async function loadCatalog(signal: AbortSignal): Promise<CatalogResult> {
  if (navigator.onLine) {
    const requestedAt = Date.now();
    const files: Record<string, unknown> = {};
    const network = AbortSignal.any([signal, AbortSignal.timeout(8_000)]);
    try {
      const catalog = await readCatalog(async (path) => {
        const response = await fetch(scope + 'data/' + path, { signal: network, cache: 'no-store' });
        if (!response.ok) throw new Error('No se pudo leer el catálogo.');
        const raw: unknown = await response.json();
        files[path] = raw;
        return raw;
      });
      signal.throwIfAborted();
      const syncedAt = Date.now();
      await saveCatalogCopy(scope, { files, syncedAt, requestedAt }).catch(() => undefined);
      return { status: 'ready', catalog, source: 'network', syncedAt };
    } catch {
      signal.throwIfAborted();
    }
  }
  try {
    const copy = await readCatalogCopy(scope, Date.now());
    if (copy === 'expired') return { status: 'expired' };
    if (copy) {
      const catalog = await readCatalog(async (path) => copy.files[path]);
      return { status: 'ready', catalog, source: 'copy', syncedAt: copy.syncedAt };
    }
  } catch { /* Una copia ausente o dañada necesita una sincronización. */ }
  return { status: 'failed' };
}

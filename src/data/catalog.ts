import type { Catalog } from '../../shared/model/catalog.ts';
import { readCatalog } from '../../shared/data/read-catalog.ts';

export function loadCatalog(signal: AbortSignal): Promise<Catalog> {
  const base = import.meta.env.BASE_URL + 'data/';
  return readCatalog(async (path) => {
    const response = await fetch(base + path, { signal });
    if (!response.ok) throw new Error('No se pudo leer el catálogo.');
    return response.json();
  });
}

import { releasePath } from '../../shared/model/catalog.ts';
import type { Catalog } from '../../shared/model/catalog.ts';
import { parseManifest, parseRelease } from '../../shared/validation/catalog.ts';

export async function loadCatalog(signal: AbortSignal): Promise<Catalog> {
  const base = import.meta.env.BASE_URL + 'data/';
  async function load(path: string): Promise<unknown> {
    const response = await fetch(base + path, { signal });
    if (!response.ok) throw new Error('No se pudo leer el catálogo.');
    return response.json();
  }

  const manifest = parseManifest(await load('manifest.json'));
  return { manifest, release: parseRelease(await load(releasePath(manifest)), manifest) };
}

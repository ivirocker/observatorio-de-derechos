import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { catalogParts } from '../shared/data/catalog-manifest.ts';
import { parseDatasetManifest } from '../shared/validation/dataset.ts';

export function catalogPublication(): Plugin {
  return {
    name: 'observatorio-catalog-publication',
    async writeBundle({ dir }) {
      if (!dir) throw new Error('La publicación del catálogo requiere un directorio de compilación.');
      const root = resolve(dir, 'data');
      const manifestFile = resolve(root, 'manifest.json');
      const manifest = parseDatasetManifest(JSON.parse(await readFile(manifestFile, 'utf8')));
      const paths = new Set(catalogParts(manifest));
      const hashes: Record<string, string> = {};
      for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
        if (!file.isFile() || !file.name.endsWith('.json')) continue;
        const name = resolve(file.parentPath, file.name);
        if (name === manifestFile) continue;
        const compact = JSON.stringify(JSON.parse(await readFile(name, 'utf8')));
        await writeFile(name, compact, 'utf8');
        const path = name.slice(root.length + 1).replaceAll('\\', '/');
        if (paths.has(path)) hashes[path] = createHash('sha256').update(compact).digest('hex');
      }
      if (Object.keys(hashes).length !== paths.size) throw new Error('Faltan fragmentos del catálogo para publicar.');
      await writeFile(manifestFile, JSON.stringify({ ...manifest, contentSha256: hashes }), 'utf8');
    },
  };
}

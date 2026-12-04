import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { brandFiles } from './brand-assets.ts';

export function pwaPublication(): Plugin {
  return {
    name: 'observatorio-pwa',
    async writeBundle({ dir }) {
      if (!dir) throw new Error('El Service Worker requiere un directorio de compilación.');
      const assets = (await readdir(join(dir, 'assets'))).filter((file) => /\.(?:js|css|woff2)$/.test(file));
      const files = ['index.html', 'manifest.webmanifest',
        ...brandFiles.map((name) => 'brand/' + name), ...assets.map((name) => 'assets/' + name)].sort();
      const source = await readFile(new URL('./pwa-shell.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(source).update(JSON.stringify(files));
      for (const file of files) hash.update(await readFile(join(dir, file)));
      const header = 'const REVISION = ' + JSON.stringify(hash.digest('hex')) + ';\n' +
        'const SHELL_FILES = ' + JSON.stringify(files) + ';\n';
      await writeFile(join(dir, 'service-worker.js'), header + source, 'utf8');
    },
  };
}

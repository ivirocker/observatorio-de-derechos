import { readdir, readFile, stat } from 'node:fs/promises';
import { pagesSite, projectBase, siteBase } from '../../config/site-base.ts';
import { validatePublicData } from './public-data.ts';

const root = new URL('../../dist/', import.meta.url);
const recognizedCredential = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|(?:AKIA|ASIA)[A-Z0-9]{16}|sk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,})\b/;

async function checkPages() {
  const base = siteBase('pages');
  const knownRoot = new Set(['index.html', '404.html', 'favicon.png', 'assets', 'data', 'licenses']);
  if (base === projectBase) knownRoot.add('sitemap.xml');
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!knownRoot.delete(entry.name) || (['assets', 'data', 'licenses'].includes(entry.name) ? !entry.isDirectory() : !entry.isFile())) {
      throw new Error('El artefacto contiene una entrada inesperada en su raíz.');
    }
  }
  if (knownRoot.size) throw new Error('Faltan archivos necesarios en el artefacto de Pages.');
  await validatePublicData(new URL('data/', root));

  async function checkFiles(directory: URL, type: 'root' | 'assets' | 'data' | 'licenses'): Promise<number> {
    let bytes = 0;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = new URL(encodeURIComponent(entry.name), directory);
      if (type !== 'root' && type !== 'data' && (!entry.isFile() ||
          !(type === 'assets' ? /\.(?:js|css|woff2)$/ : /^[-a-z]+\.txt$/).test(entry.name))) {
        throw new Error('Archivo inesperado en recursos de Pages.');
      }
      if (entry.isDirectory()) {
        bytes += await checkFiles(new URL('./' + encodeURIComponent(entry.name) + '/', directory), type === 'root' ?
          (entry.name as 'assets' | 'data' | 'licenses') : type);
        continue;
      }
      if (!entry.isFile()) throw new Error('El artefacto contiene un enlace o un tipo de archivo inesperado.');
      bytes += (await stat(file)).size;
      if (/\.(?:html|js|css|json|xml|txt)$/.test(entry.name) && recognizedCredential.test(await readFile(file, 'utf8'))) {
        throw new Error('Patrón de credencial detectado en el artefacto.');
      }
    }
    return bytes;
  }

  const bytes = await checkFiles(root, 'root');
  if (bytes > 1_000_000_000) throw new Error('El artefacto supera el límite de tamaño de GitHub Pages.');
  const html = await readFile(new URL('index.html', root), 'utf8');
  const errorPage = await readFile(new URL('404.html', root), 'utf8');
  if (!html.includes(`href="${base}favicon.png"`) || !html.includes(`src="${base}assets/`) ||
      !errorPage.includes(`href="${base}"`) || !errorPage.includes('content="noindex"')) {
    throw new Error('Recursos, ruta base o página de error incorrectos en el artefacto.');
  }
  if (base === projectBase) {
    const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8');
    if (!html.includes(`rel="canonical" href="${pagesSite}"`) || !sitemap.includes(`<loc>${pagesSite}</loc>`)) {
      throw new Error('La URL canónica y el sitemap deben señalar la portada de Pages.');
    }
  }
  console.log('Artefacto estático de Pages validado (' + bytes + ' bytes).');
}

await checkPages();

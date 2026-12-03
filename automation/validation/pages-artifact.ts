import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { catalogTransport } from '../../shared/data/catalog-manifest.ts';
import { readdir, readFile, stat } from 'node:fs/promises';
import { appContentPolicy } from '../../config/pages-publication.ts';
import { pagesSite, projectBase, siteBase } from '../../config/site-base.ts';
import { installIcons } from '../../config/pwa-publication.ts';
import { validatePublicData } from './public-data.ts';

const root = new URL('../../dist/', import.meta.url);
const recognizedCredential = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|(?:AKIA|ASIA)[A-Z0-9]{16}|sk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,})\b/;

async function checkPages() {
  const base = siteBase('pages');
  const directories = new Set(['assets', 'data', 'licenses', 'icons']);
  const knownRoot = new Set(['index.html', '404.html', 'favicon.png', 'manifest.webmanifest', 'service-worker.js', ...directories]);
  if (base === projectBase) knownRoot.add('sitemap.xml');
  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!knownRoot.delete(entry.name) || (directories.has(entry.name) ? !entry.isDirectory() : !entry.isFile())) {
      throw new Error('El artefacto contiene una entrada inesperada en su raíz.');
    }
  }
  if (knownRoot.size) throw new Error('Faltan archivos necesarios en el artefacto de Pages.');
  const data = new URL('data/', root);
  await validatePublicData(data);
  const manifestBytes = await readFile(new URL('manifest.json', data));
  const { hashes } = catalogTransport(JSON.parse(manifestBytes.toString('utf8')));
  if (!hashes) throw new Error('Faltan las huellas del catálogo en el artefacto.');
  let catalogBytes = manifestBytes.length;
  for (const [path, hash] of Object.entries(hashes)) {
    const body = await readFile(new URL(path, data));
    if (createHash('sha256').update(body).digest('hex') !== hash) throw new Error('La huella del catálogo no coincide.');
    catalogBytes += body.length;
  }
  if (catalogBytes > 3_000_000) throw new Error('El corte activo supera el presupuesto de 3 MB.');

  async function checkFiles(directory: URL, type: 'root' | 'assets' | 'data' | 'licenses' | 'icons'): Promise<number> {
    let bytes = 0;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = new URL(encodeURIComponent(entry.name), directory);
      if (type !== 'root' && type !== 'data' && (!entry.isFile() ||
          !(type === 'icons' ? installIcons.includes(entry.name) :
            (type === 'assets' ? /\.(?:js|css|woff2|webp)$/ : /^[-a-z]+\.txt$/).test(entry.name)))) {
        throw new Error('Archivo inesperado en recursos de Pages.');
      }
      if (entry.isDirectory()) {
        bytes += await checkFiles(new URL('./' + encodeURIComponent(entry.name) + '/', directory), type === 'root' ?
          (entry.name as 'assets' | 'data' | 'licenses' | 'icons') : type);
        continue;
      }
      if (!entry.isFile()) throw new Error('El artefacto contiene un enlace o un tipo de archivo inesperado.');
      bytes += (await stat(file)).size;
      if (/\.(?:html|js|css|json|xml|txt|webmanifest)$/.test(entry.name) && recognizedCredential.test(await readFile(file, 'utf8'))) {
        throw new Error('Patrón de credencial detectado en el artefacto.');
      }
    }
    return bytes;
  }

  const bytes = await checkFiles(root, 'root');
  if (bytes > 100_000_000) throw new Error('El artefacto supera el presupuesto de 100 MB.');
  const html = await readFile(new URL('index.html', root), 'utf8');
  const initialScripts = new Set([...html.matchAll(/assets\/[\w.-]+\.js/g)].map(([path]) => path));
  let startupBytes = 0;
  for (const path of initialScripts) startupBytes += gzipSync(await readFile(new URL(path, root))).length;
  if (!startupBytes || startupBytes > 115_000) throw new Error('JavaScript inicial fuera del presupuesto de 115 kB gzip.');
  const errorPage = await readFile(new URL('404.html', root), 'utf8');
  if (!html.includes(`href="${base}favicon.png"`) || !html.includes(`src="${base}assets/`) ||
      !html.includes(`href="${base}manifest.webmanifest"`) || !errorPage.includes(`href="${base}"`) || !errorPage.includes('content="noindex"')) {
    throw new Error('Recursos, ruta base o página de error incorrectos en el artefacto.');
  }
  const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', root), 'utf8'));
  if (manifest.id !== projectBase || manifest.scope !== './' || manifest.start_url !== './' || manifest.display !== 'standalone' ||
      !Array.isArray(manifest.icons) || manifest.icons.length !== installIcons.length) {
    throw new Error('El manifiesto instalable debe conservar el alcance relativo a Pages.');
  }
  for (const name of installIcons) {
    const file = 'icons/' + name;
    const size = name.includes('192') ? 192 : 512;
    const purpose = name.includes('maskable') ? 'maskable' : 'any';
    const png = await readFile(new URL(file, root));
    if (png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || png.readUInt32BE(16) !== size || png.readUInt32BE(20) !== size ||
        !manifest.icons.some((icon: Record<string, unknown>) => icon.src === file && icon.sizes === `${size}x${size}` && icon.purpose === purpose)) {
      throw new Error('Icono PWA ausente o incompatible.');
    }
  }
  if (!html.replaceAll('&#39;', "'").includes(appContentPolicy) || !errorPage.includes("style-src 'sha256-")) {
    throw new Error('Falta la política de contenido en el artefacto.');
  }
  if (base === projectBase) {
    const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8');
    if (!html.includes(`rel="canonical" href="${pagesSite}"`) || !sitemap.includes(`<loc>${pagesSite}</loc>`)) {
      throw new Error('La URL canónica y el sitemap deben señalar la portada de Pages.');
    }
  }
  console.log('Artefacto estático de Pages validado (' + bytes + ' bytes).');
  console.log('Corte activo: ' + catalogBytes + ' bytes. JavaScript inicial: ' + startupBytes + ' bytes gzip.');
}

await checkPages();

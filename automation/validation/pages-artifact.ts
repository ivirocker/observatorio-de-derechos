import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { catalogTransport } from '../../shared/data/catalog-manifest.ts';
import { readdir, readFile, stat } from 'node:fs/promises';
import { appContentPolicy } from '../../config/pages-publication.ts';
import { pagesSite, projectBase, siteBase } from '../../config/site-base.ts';
import { brandFiles, brandRasters, brandVectors, installIcons } from '../../config/brand-assets.ts';
import { validatePublicData } from './public-data.ts';

const root = new URL('../../dist/', import.meta.url);
const recognizedCredential = /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|(?:AKIA|ASIA)[A-Z0-9]{16}|sk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,})\b/;

async function checkBrand(html: string, errorPage: string, base: string) {
  for (const name of ['favicon.svg', 'icon-16.png', 'icon-32.png', 'icon-48.png', 'icon-180.png']) {
    if (!html.includes(`href="${base}brand/${name}"`)) throw new Error('Falta una referencia de marca en la portada: ' + name);
  }
  for (const name of brandVectors) {
    if (!errorPage.includes(`"${base}brand/${name}"`)) throw new Error('Falta una referencia de marca en la página de error: ' + name);
  }

  const vectors = await Promise.all(brandVectors.map((name) => readFile(new URL('brand/' + name, root), 'utf8')));
  const vectorFormat = /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1100" height="1100" viewBox="90 92 1100 1100">(?:<style>@media\(prefers-color-scheme:dark\)\{path:first-of-type\{fill:#[\da-f]{6}\}\}<\/style>)?<path fill="#[\da-f]{6}" fill-rule="evenodd" d="([\d.MLZ ]+)"\/><path fill="#[\da-f]{6}" fill-rule="evenodd" d="([\d.MLZ ]+)"\/><\/svg>\s*$/;
  const light = vectorFormat.exec(vectors[0] ?? '');
  if (!light || vectors.some((svg) => {
    const shape = vectorFormat.exec(svg);
    return !shape || shape[1] !== light[1] || shape[2] !== light[2];
  }) || vectors[0] === vectors[1] || !vectors[2]?.includes('prefers-color-scheme:dark')) {
    throw new Error('Los SVG de marca deben ser autónomos y conservar la misma geometría en los dos temas.');
  }

  for (const { name, width, height } of brandRasters) {
    const png = await readFile(new URL('brand/' + name, root));
    if (png.length < 24 || png.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
        png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
      throw new Error('Dimensiones o formato del PNG incorrectos: ' + name);
    }
  }
  const worker = await readFile(new URL('service-worker.js', root), 'utf8');
  const cachePaths: string[] = JSON.parse(/^const SHELL_FILES = (.+);$/m.exec(worker)?.[1] ?? '[]');
  if (brandFiles.some((name) => !cachePaths.includes('brand/' + name))) {
    throw new Error('Faltan recursos de marca en la caché sin conexión.');
  }
}

async function checkPages() {
  const base = siteBase('pages');
  const directories = new Set(['assets', 'data', 'licenses', 'brand']);
  const knownRoot = new Set(['index.html', '404.html', 'manifest.webmanifest', 'service-worker.js', ...directories]);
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

  type ArtifactDirectory = 'root' | 'assets' | 'data' | 'licenses' | 'brand';
  async function checkFiles(directory: URL, type: ArtifactDirectory): Promise<number> {
    let bytes = 0;
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = new URL(encodeURIComponent(entry.name), directory);
      if (type !== 'root' && type !== 'data' && (!entry.isFile() ||
          !(type === 'brand' ? brandFiles.includes(entry.name) :
            (type === 'assets' ? /\.(?:js|css|woff2)$/ : /^[-a-z]+\.txt$/).test(entry.name)))) {
        throw new Error('Archivo inesperado en recursos de Pages.');
      }
      if (entry.isDirectory()) {
        bytes += await checkFiles(new URL('./' + encodeURIComponent(entry.name) + '/', directory),
          type === 'root' ? entry.name as ArtifactDirectory : type);
        continue;
      }
      if (!entry.isFile()) throw new Error('El artefacto contiene un enlace o un tipo de archivo inesperado.');
      bytes += (await stat(file)).size;
      if (/\.(?:html|js|css|json|svg|xml|txt|webmanifest)$/.test(entry.name) && recognizedCredential.test(await readFile(file, 'utf8'))) {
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
  if (!html.includes(`src="${base}assets/`) ||
      !html.includes(`href="${base}manifest.webmanifest"`) || !errorPage.includes(`href="${base}"`) || !errorPage.includes('content="noindex"')) {
    throw new Error('Recursos, ruta base o página de error incorrectos en el artefacto.');
  }
  await checkBrand(html, errorPage, base);
  const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', root), 'utf8'));
  if (manifest.id !== projectBase || manifest.scope !== './' || manifest.start_url !== './' || manifest.display !== 'standalone' ||
      !Array.isArray(manifest.icons) || manifest.icons.length !== installIcons.length) {
    throw new Error('El manifiesto instalable debe conservar el alcance relativo a Pages.');
  }
  for (const { src, sizes, purpose } of installIcons) {
    if (!manifest.icons.some((icon: Record<string, unknown>) =>
      icon.src === src && icon.sizes === sizes && icon.type === 'image/png' && icon.purpose === purpose)) {
      throw new Error('Icono PWA ausente o incompatible.');
    }
  }
  if (manifest.shortcuts?.[0]?.url !== './#/parlamento' || manifest.shortcuts[0].icons?.[0]?.src !== 'brand/icon-192.png') {
    throw new Error('El acceso directo de la aplicación debe usar el icono oficial.');
  }
  if (!html.replaceAll('&#39;', "'").includes(appContentPolicy) || !errorPage.includes("style-src 'sha256-")) {
    throw new Error('Falta la política de contenido en el artefacto.');
  }
  if (base === projectBase) {
    const sitemap = await readFile(new URL('sitemap.xml', root), 'utf8');
    if (!html.includes(`rel="canonical" href="${pagesSite}"`) || !sitemap.includes(`<loc>${pagesSite}</loc>`) ||
        !html.includes(`property="og:image" content="${pagesSite}brand/social.png"`)) {
      throw new Error('La URL canónica y el sitemap deben señalar la portada de Pages.');
    }
  }
  console.log('Artefacto estático de Pages validado (' + bytes + ' bytes).');
  console.log('Corte activo: ' + catalogBytes + ' bytes. JavaScript inicial: ' + startupBytes + ' bytes gzip.');
}

await checkPages();

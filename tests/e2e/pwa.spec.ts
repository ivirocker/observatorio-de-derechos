import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { devices, type Page } from '@playwright/test';
import { catalogLifetimeMs } from '../../src/data/catalog-copy';
import { projectBase } from '../../config/site-base.ts';
import { brandFiles } from '../../config/brand-assets.ts';
import { expect, test } from './fixtures';

const record = 'Reforma del artículo 49 de la Constitución';
const route = './#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49';
const snapshot = 'La información corresponde a la última sincronización disponible.';

async function openReady(page: Page) {
  await page.goto(route);
  await expect(page.getByRole('heading', { name: record })).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
}

test('el modo móvil Chromium lee el manifiesto instalable y recarga una ficha sin red', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ ...devices['Pixel 7'], baseURL });
  try {
    const page = await context.newPage();
    await openReady(page);
    const session = await context.newCDPSession(page);
    const manifest = await session.send('Page.getAppManifest');
    expect(manifest.url).toBe(new URL('manifest.webmanifest', baseURL).href);
    expect(manifest.errors).toEqual([]);
    expect(JSON.parse(manifest.data ?? 'null')).toMatchObject({ id: projectBase, start_url: './', scope: './', display: 'standalone', icons: [
      { src: 'brand/icon-192.png', sizes: '192x192', purpose: 'any' },
      { src: 'brand/icon-512.png', sizes: '512x512', purpose: 'any' },
      { src: 'brand/icon-maskable-512.png', sizes: '512x512', purpose: 'maskable' },
    ], shortcuts: [{ url: './#/parlamento', icons: [{ src: 'brand/icon-192.png' }] }] });
    const installability = await session.send('Page.getInstallabilityErrors');
    expect(installability.installabilityErrors).toEqual([]);
    const storedAt = await page.getByText('Última sincronización del catálogo').locator('time').first().getAttribute('datetime');
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { name: record })).toBeVisible();
    await expect(page.getByText(snapshot, { exact: false })).toBeVisible();
    const cachedIcons = await page.evaluate(async () => {
      const key = (await caches.keys()).find((name) => name.startsWith('observatorio-shell:'));
      if (!key) return [];
      return (await (await caches.open(key)).keys()).map((request) => new URL(request.url).pathname);
    });
    expect(cachedIcons).toEqual(expect.arrayContaining(brandFiles.map((name) => projectBase + 'brand/' + name)));
    await expect(page.locator('.brand img:visible')).toHaveClass('brand-light');
    await page.getByRole('button', { name: 'Modo oscuro' }).click();
    const logo = page.locator('.brand img:visible');
    await expect(logo).toHaveClass('brand-dark');
    await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(96);
    await expect(page.getByText('Última sincronización del catálogo').locator('time').first()).toHaveAttribute('datetime', storedAt!);
    await context.setOffline(false);
    await expect(page.getByText(snapshot, { exact: false })).toHaveCount(0, { timeout: 12_000 });
  } finally {
    await context.close();
  }
});

test('los iconos instalados dejan margen alrededor de la O, incluso al recortarlos', async ({ page }) => {
  await page.goto('./');
  const icons = await page.evaluate(async () => Promise.all([
    ['icon-180.png', 180, true],
    ['icon-192.png', 192, false],
    ['icon-512.png', 512, false],
    ['icon-maskable-512.png', 512, true],
  ].map(async ([name, size, opaque]) => {
    const image = new Image();
    image.src = new URL('brand/' + name, document.baseURI).href;
    await image.decode();
    const canvas = document.createElement('canvas');
    const side = Number(size);
    canvas.width = canvas.height = side;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, side, side);
    let radius = 0;
    let ink = 0;
    let transparent = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] !== 255) transparent += 1;
      // El verde de los dos trazos es claro; el fondo azul marino no cuenta.
      if (data[i + 1]! <= 90 || data[i + 3] !== 255) continue;
      ink += 1;
      const pixel = i / 4;
      radius = Math.max(radius, Math.hypot(pixel % side + 0.5 - side / 2, Math.floor(pixel / side) + 0.5 - side / 2));
    }
    const centerIndex = (side / 2 * side + side / 2) * 4;
    return { name, radius: radius / side, ink: ink / (side * side), transparent, opaque, center: Array.from(data.subarray(centerIndex, centerIndex + 4)) };
  })));
  for (const { name, radius, ink, transparent, opaque, center } of icons) {
    expect(ink, String(name)).toBeGreaterThan(0.06);
    expect(radius, String(name)).toBeGreaterThan(0.24);
    expect(radius, String(name)).toBeLessThan(0.27);
    expect(center).toEqual([8, 36, 61, 255]);
    if (opaque) expect(transparent).toBe(0);
  }
});

test('reutiliza por huella los fragmentos validados con una sola consulta del manifiesto', async ({ page }) => {
  const parts: string[] = [];
  page.on('request', (request) => {
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/data/manifest.json') || path.includes('/data/releases/')) parts.push(path);
  });
  await openReady(page);
  await expect.poll(() => page.evaluate(() => Boolean(localStorage.getItem('observatorio-unread-news-v1')))).toBe(true);
  const count=page.locator('.primary-nav-news .news-entry-count');
  await expect(count).toHaveCount(0);
  expect(parts.filter((path) => path.includes('/data/releases/'))).not.toHaveLength(0);
  parts.length = 0;
  await page.reload();
  await expect(page.getByRole('heading', { name: record })).toBeVisible();
  await expect(count).toHaveCount(0);
  expect(parts).toEqual([projectBase + 'data/manifest.json']);
});

test('un corte incompleto conserva la copia válida y un corte caducado requiere conexión', async ({ page, context }) => {
  const now = new Date('2026-12-03T11:00:00Z');
  await page.clock.setFixedTime(now);
  await openReady(page);
  await page.route('**/data/manifest.json', async (route) => {
    const response = await route.fetch();
    const manifest: { contentSha256: Record<string, string> } = await response.json();
    const path = Object.keys(manifest.contentSha256).find((key) => key.endsWith('/changes/2024.json'));
    if (!path) throw new Error('Falta el fragmento de prueba.');
    manifest.contentSha256[path] = '0'.repeat(64);
    await route.fulfill({ response, json: manifest });
  });
  await page.route('**/data/releases/**/changes/2024.json', (request) => request.fulfill({ status: 503 }));
  await page.reload();
  await expect(page.getByRole('heading', { name: record })).toBeVisible();
  await expect(page.getByText(/El catálogo en línea no está disponible/)).toBeVisible();
  await page.unroute('**/data/manifest.json');
  await page.unroute('**/data/releases/**/changes/2024.json');
  await context.setOffline(true);
  await page.clock.setFixedTime(new Date(now.getTime() + catalogLifetimeMs + 1));
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('La copia sin conexión ha caducado');
  await expect(page.getByRole('heading', { name: record })).toHaveCount(0);
  await context.setOffline(false);
  await expect(page.getByRole('heading', { name: record })).toBeVisible();
});

test('avisa cuando el navegador no puede guardar el catálogo para consultarlo sin red', async ({ page, context }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => { throw new DOMException('Almacenamiento bloqueado', 'SecurityError'); };
  });
  await openReady(page);
  await expect(page.getByText('El navegador no pudo guardar el catálogo para consultarlo sin conexión.')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('alert')).toContainText('No hay una copia válida guardada');
});

test('oculta una copia abierta si el reloj retrocede antes de la sincronización', async ({ page, context }) => {
  const now = new Date('2026-12-03T11:00:00Z');
  await page.clock.setFixedTime(now);
  await openReady(page);
  await context.setOffline(true);
  await page.clock.setFixedTime(new Date(now.getTime() - 60_000));
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByRole('alert')).toContainText('La copia sin conexión ha caducado');
  await expect(page.getByRole('heading', { name: record })).toHaveCount(0);
});

test('avisa de un Service Worker nuevo, activa el cambio y retira la caché anterior', async ({ browser }) => {
  test.skip(Boolean(process.env.PLAYWRIGHT_PUBLIC_URL), 'La sustitución de versión se prueba en un servidor aislado.');
  const dist = new URL('../../dist/', import.meta.url);
  const mime: Record<string, string> = { html: 'text/html', js: 'text/javascript', css: 'text/css',
    json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2' };
  let newWorker = false;
  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://127.0.0.1').pathname;
    const file = path.slice(projectBase.length) || 'index.html';
    if (!path.startsWith(projectBase) || !/^[\w./-]+$/.test(file) || (file.split('/').includes('..'))) {
      response.writeHead(404).end();
      return;
    }
    void readFile(new URL(file, dist)).then((content) => {
      const body = newWorker && file === 'service-worker.js'
        ? content.toString('utf8').replace(/const REVISION = "[^"]+";/, 'const REVISION = "prueba-segunda-version";') : content;
      response.writeHead(200, { 'Content-Type': mime[file.split('.').at(-1) ?? ''] ?? 'application/octet-stream' }).end(body);
    }, () => response.writeHead(404).end());
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No se pudo iniciar el ensayo HTTP de actualización.');
  const context = await browser.newContext({ baseURL: 'http://127.0.0.1:' + address.port + projectBase });
  try {
    const page = await context.newPage();
    await openReady(page);
    const shellCaches = () => page.evaluate(async () => (await caches.keys()).filter((name) => name.startsWith('observatorio-shell:')));
    const previous = await shellCaches();
    expect(previous).toHaveLength(1);
    newWorker = true;
    await page.evaluate(async () => { const registration = await navigator.serviceWorker.ready; await registration.update(); });
    const update = page.getByRole('button', { name: 'Nueva versión disponible. Actualizar' });
    await expect(update).toBeVisible();
    await Promise.all([
      page.waitForEvent('framenavigated', (frame) => frame === page.mainFrame()),
      update.click(),
    ]);
    await expect(page.getByRole('heading', { name: record })).toBeVisible();
    await expect.poll(shellCaches).toEqual([
      expect.stringContaining(':prueba-segunda-version'),
    ]);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole('heading', { name: record })).toBeVisible();
    await expect.poll(() => page.locator('.brand img:visible').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(96);
    await page.goto('./#/parlamento');
    await expect(page.getByRole('heading', { name: 'Votaciones del Congreso' })).toBeVisible();
  } finally {
    await context.close();
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

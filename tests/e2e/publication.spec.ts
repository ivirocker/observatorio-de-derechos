import { pagesSite } from '../../config/site-base.ts';
import { expect, test } from './fixtures';

test('publica los metadatos y los recursos estáticos bajo el prefijo del proyecto', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.ok()).toBe(true);
  await expect(page).toHaveTitle(/Observatorio del Congreso$/);
  await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute('content', 'Observatorio del Congreso');
  await expect(page.locator('head meta[name="apple-mobile-web-app-title"]')).toHaveAttribute('content', 'Observatorio del Congreso');
  const app = await (await page.request.get('./manifest.webmanifest')).json();
  expect(app).toMatchObject({ name: 'Observatorio del Congreso', id: '/observatorio-de-derechos/', start_url: './', scope: './' });
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', pagesSite);
  await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute('content', pagesSite);
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute('content', /fuentes parlamentarias/);
  const sitemap = await page.request.get('./sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain(`<loc>${pagesSite}</loc>`);
  await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute('content', pagesSite + 'brand/social.png');
  await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveAttribute('href', /\/brand\/icon-180\.png$/);
  const ico = await page.request.get('./brand/favicon.svg');
  expect(ico.headers()['content-type']).toContain('image/svg+xml');
  const favicon = await ico.text();
  expect(favicon).toContain('data-mark="app"');
  expect(favicon).not.toContain('data-motif="eye"');
  for (const tone of ['light', 'dark']) {
    const logo = await page.request.get('./brand/logo-' + tone + '.svg');
    const svg = await logo.text();
    expect(svg).toContain('data-mark="header"');
    expect(svg).not.toContain('data-motif="eye"');
    expect(svg.match(/<path\b/g)).toHaveLength(2);
  }
  for (const name of ['icon-16.png', 'icon-32.png', 'icon-48.png', 'icon-180.png', 'social.png']) {
    const png = await page.request.get('./brand/' + name);
    expect(png.headers()['content-type']).toContain('image/png');
    expect((await png.body()).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  }
});

test('aplica la política de contenido sin bloquear la carga diferida de las fichas', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      document.documentElement.dataset.blockedByPolicy = event.violatedDirective;
    });
  });
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  await expect(page.getByRole('heading', { name: 'Resultado de la votación' })).toBeVisible();
  const policy = page.locator('head meta[http-equiv="Content-Security-Policy"]');
  await expect(policy).toHaveAttribute('content', /default-src 'none'.*img-src 'self';.*script-src 'self'.*connect-src 'self'/);
  await expect.poll(() => page.locator('.brand img:visible').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(96);
  await page.getByRole('button', { name: 'Modo oscuro' }).click();
  await expect.poll(() => page.locator('.brand img:visible').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(96);
  await expect(page.locator('html')).not.toHaveAttribute('data-blocked-by-policy');
});

test('recarga un enlace directo en escritorio y móvil con datos, fuentes y tipografía locales', async ({ browser, baseURL }) => {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 360, height: 800 }]) {
    const page = await browser.newPage({ baseURL, viewport, isMobile: viewport.width === 360, hasTouch: viewport.width === 360 });
    const failed: string[] = [];
    page.on('requestfailed', (request) => failed.push(request.url()));
    page.on('response', (response) => {
      if (response.status() >= 400 && /\/(assets|data)\//.test(new URL(response.url()).pathname)) failed.push(response.url());
    });
    try {
      await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
      const title = page.getByRole('heading', { name: 'Reforma del artículo 49 de la Constitución', exact: true });
      await expect(title).toBeVisible();
      await page.evaluate(async () => { await document.fonts.ready; });
      // Finish the first document's background history read before intentionally discarding it.
      // Keep asserting that every local asset and data request completes without failure.
      const news = page.locator('#primary-news-description');
      await expect(news).toHaveText(/^\d+ novedades documentadas en los últimos 7 días$/);
      await page.reload();
      await expect(title).toBeVisible();
      await page.getByText('Ver detalles', { exact: true }).click();
      await page.locator('.vote-context > summary').click();
      await expect(page.getByRole('heading', { name: 'Fuentes oficiales' })).toBeVisible();
      const localFonts = await page.evaluate(async () => {
        const fonts = await document.fonts.ready;
        return [...fonts].filter((font) => font.status === 'loaded').map((font) => font.family.replace(/["']/g, ''));
      });
      expect(localFonts).toEqual(expect.arrayContaining(['Newsreader', 'Instrument Sans']));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      await expect(news).toHaveText(/^\d+ novedades documentadas en los últimos 7 días$/);
      expect(failed).toEqual([]);
    } finally {
      await page.close();
    }
  }
});

test('gestiona rutas ausentes con una página que permite volver al sitio sin JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false, colorScheme: 'dark' });
  try {
    const missing = await page.goto('./comprobacion-pagina-ausente-publicacion');
    expect(missing?.status()).toBe(404);
    if (!process.env.PLAYWRIGHT_PUBLIC_URL) await page.goto('./404.html');
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('main')).toHaveCSS('max-width', '640px');
    await expect.poll(() => page.locator('main picture img').evaluate((image: HTMLImageElement) =>
      image.naturalWidth > 0 && image.currentSrc.endsWith('/brand/logo-dark.svg'))).toBe(true);
    await page.getByRole('link', { name: 'Volver al inicio' }).click();
    await expect(page.getByRole('heading', { name: 'Observatorio del Congreso' })).toBeVisible();
    await expect.poll(() => page.locator('main img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(48);
  } finally {
    await page.close();
  }
});

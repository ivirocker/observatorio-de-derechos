import { pagesSite } from '../../config/site-base.ts';
import { expect, test } from './fixtures';

test('publica los metadatos y los recursos estáticos bajo el prefijo del proyecto', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.ok()).toBe(true);
  await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', pagesSite);
  await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute('content', pagesSite);
  await expect(page.locator('head meta[name="description"]')).toHaveAttribute('content', /fuentes parlamentarias/);
  const sitemap = await page.request.get('./sitemap.xml');
  expect(sitemap.ok()).toBe(true);
  expect(await sitemap.text()).toContain(`<loc>${pagesSite}</loc>`);
  const ico = await page.request.get('./favicon.png');
  expect(ico.headers()['content-type']).toContain('image/png');
  expect((await ico.body()).subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
});

test('aplica la política de contenido sin bloquear la carga diferida y los gráficos', async ({ page }) => {
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      document.documentElement.dataset.blockedByPolicy = event.violatedDirective;
    });
  });
  await page.goto('./#/panorama');
  await expect(page.getByRole('heading', { name: 'Panorama de los derechos' })).toBeVisible();
  const policy = page.locator('head meta[http-equiv="Content-Security-Policy"]');
  await expect(policy).toHaveAttribute('content', /default-src 'none'.*script-src 'self'.*connect-src 'self'/);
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
      await page.goto('./#/cambios/reforma-articulo-49-2024');
      const title = page.getByRole('heading', { name: 'Reforma del artículo 49 de la Constitución', exact: true });
      await expect(title).toBeVisible();
      await page.reload();
      await expect(title).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Fuentes oficiales' })).toBeVisible();
      const localFonts = await page.evaluate(async () => {
        const fonts = await document.fonts.ready;
        return [...fonts].filter((font) => font.status === 'loaded').map((font) => font.family.replace(/["']/g, ''));
      });
      expect(localFonts).toEqual(expect.arrayContaining(['Newsreader', 'Instrument Sans']));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
      expect(failed).toEqual([]);
    } finally {
      await page.close();
    }
  }
});

test('gestiona rutas ausentes con una página que permite volver al sitio sin JavaScript', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  try {
    const missing = await page.goto('./comprobacion-pagina-ausente-publicacion');
    expect(missing?.status()).toBe(404);
    if (!process.env.PLAYWRIGHT_PUBLIC_URL) await page.goto('./404.html');
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
    await expect(page.locator('head meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('main')).toHaveCSS('max-width', '640px');
    await page.getByRole('link', { name: 'Volver al inicio' }).click();
    await expect(page.getByRole('heading', { name: 'Observatorio de Derechos' })).toBeVisible();
  } finally {
    await page.close();
  }
});

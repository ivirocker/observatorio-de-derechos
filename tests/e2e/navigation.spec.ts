import { expect, test } from './fixtures';

test('la navegación principal permanece accesible y conserva el listado filtrado', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('./#/parlamento?year=2024');
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso', exact: true })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  const votes = nav.getByRole('link', { name: 'Votaciones', exact: true });
  const compare = nav.getByRole('link', { name: 'Comparar: cómo vota cada partido' });
  const news = nav.getByRole('link', { name: 'Novedades: noticias y novedades' });
  const personal = nav.getByRole('link', { name: 'Mi espacio: Mi Observatorio' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  await expect(votes).toHaveAttribute('aria-current', 'page');
  await expect(compare).toHaveAttribute('href', '#/comparador?year=2024');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  for (const link of [votes, compare, news, personal]) {
    const rect = await link.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect!.width).toBeGreaterThanOrEqual(44);
    expect(rect!.height).toBeGreaterThanOrEqual(44);
    expect(rect!.y + rect!.height).toBeLessThanOrEqual(780);
    expect(rect!.y).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const footer = await page.locator('.site-footer').boundingBox();
  const bar = await nav.boundingBox();
  expect(footer!.y + footer!.height).toBeLessThanOrEqual(bar!.y + 1);
  await compare.click();
  await expect(page.getByRole('heading', { name: 'Cómo vota cada partido', exact: true })).toBeVisible();
  await expect(compare).toHaveAttribute('aria-current', 'page');
  await news.click();
  await expect(page.getByRole('heading', { name: 'Noticias y novedades', exact: true })).toBeVisible();
  await expect(news).toHaveAttribute('aria-current', 'page');
  await personal.click();
  await expect(page.getByRole('heading', { name: 'Mi Observatorio', exact: true })).toBeVisible();
  await expect(personal).toHaveAttribute('aria-current', 'page');
  await votes.click();
  await expect(page).toHaveURL(/#\/parlamento\?year=2024$/);
  await expect(votes).toHaveAttribute('aria-current', 'page');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link')).toHaveCount(4);
});

import { expect, test } from './fixtures';

test('la navegación principal permanece accesible y conserva el listado filtrado', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('./#/parlamento?year=2024');
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso', exact: true })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  const votes = nav.getByRole('link', { name: 'Votaciones', exact: true });
  const compare = nav.getByRole('link', { name: 'Comparar: cómo votan los grupos' });
  const news = nav.getByRole('link', { name: 'Novedades: noticias y novedades' });
  const personal = nav.getByRole('link', { name: 'Mi espacio' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  await expect(votes).toHaveAttribute('aria-current', 'page');
  await expect(compare).toHaveAttribute('href', '#/comparador?year=2024');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(nav.locator('.primary-nav-label')).toHaveText(['Votaciones', 'Novedades', 'Comparar', 'Mi espacio']);
  let previousX = -1;
  for (const link of [votes, news, compare, personal]) {
    const rect = await link.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect!.x).toBeGreaterThan(previousX);
    previousX = rect!.x;
    expect(rect!.width).toBeGreaterThanOrEqual(44);
    expect(rect!.height).toBeGreaterThanOrEqual(44);
    expect(rect!.y + rect!.height).toBeLessThanOrEqual(780);
    expect(rect!.y).toBeGreaterThan(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const header = await page.getByRole('banner').boundingBox();
  expect(header!.y).toBeCloseTo(0, 0);
  expect(header!.height).toBeGreaterThanOrEqual(44);
  const footer = await page.locator('.site-footer').boundingBox();
  const bar = await nav.boundingBox();
  expect(footer!.y + footer!.height).toBeLessThanOrEqual(bar!.y + 1);
  await compare.click();
  await expect(page.getByRole('heading', { name: 'Cómo votan los grupos', exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /^Volver a / })).toHaveCount(0);
  await expect(compare).toHaveAttribute('aria-current', 'page');
  await news.click();
  await expect(page.getByRole('heading', { name: 'Novedades', exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /^Volver a / })).toHaveCount(0);
  await expect(news).toHaveAttribute('aria-current', 'page');
  await personal.click();
  await expect(page.getByRole('heading', { name: 'Mi espacio', exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: /^Volver a / })).toHaveCount(0);
  await expect(personal).toHaveAttribute('aria-current', 'page');
  await votes.click();
  await expect(page).toHaveURL(/#\/parlamento\?year=2024$/);
  await expect(votes).toHaveAttribute('aria-current', 'page');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link')).toHaveCount(4);
});

test('la cabecera fija no tapa el recuento ni duplica los enlaces de regreso', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const header = page.getByRole('banner');
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  await expect(page.getByRole('main').getByRole('link', { name: /^Volver a / })).toHaveCount(0);
  await expect(nav.getByRole('link', { name: 'Votaciones', exact: true })).toHaveAttribute('aria-current', 'location');
  const heading = page.getByRole('heading', { name: 'Resultado de la votación', exact: true });
  await heading.scrollIntoViewIfNeeded();
  const top = await header.boundingBox();
  const target = await heading.boundingBox();
  const bottom = await nav.boundingBox();
  expect(top!.y).toBeCloseTo(0, 0);
  expect(target!.y).toBeGreaterThanOrEqual(top!.y + top!.height - 1);
  expect(target!.y + target!.height).toBeLessThanOrEqual(bottom!.y);
  await nav.getByRole('link', { name: 'Votaciones', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso', exact: true })).toBeVisible();
});

test('al volver de una ficha recupera su posición, la página y el criterio de búsqueda', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#/parlamento?group=grupo%3Apopular&page=2');
  const matched = page.locator('.vote-list > li').nth(3);
  const title = matched.locator('h2 a');
  await title.waitFor({state:'visible'});
  await page.evaluate(async () => { await document.fonts.ready; });
  await title.evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(title).toBeInViewport({ ratio:1 });
  const id = await matched.getAttribute('data-vote-list-id');
  expect(id).toBeTruthy();
  // The card remembers its position at the click, not before Playwright's actionability scroll.
  await title.evaluate(element=>element.addEventListener('click',()=>{
    const card=element.closest('.vote-list > li');
    if(card) document.documentElement.dataset.returnTestOffset=String(card.getBoundingClientRect().top);
  },{once:true}));
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(500);
  await title.click();
  const offset = await page.locator('html').getAttribute('data-return-test-offset');
  expect(offset).not.toBeNull();
  const y = Number(offset);
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(150);
  const back = page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Votaciones', exact: true });
  await back.click();
  await expect(page).toHaveURL(/[?&]group=grupo%3Apopular&page=2/);
  const restored = page.locator('[data-vote-list-id="' + id + '"]');
  await expect.poll(async () => Math.abs((await restored.boundingBox())!.y - y)).toBeLessThan(8);
  await expect(restored.locator('h2 a')).toBeFocused();
});

test('la recuperación también funciona con Atrás del navegador desde la portada', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const matched = page.locator('.vote-list > li').nth(6);
  await matched.locator('h2 a').evaluate(element => element.scrollIntoView({ behavior: 'instant', block: 'center' }));
  const id = await matched.getAttribute('data-vote-list-id');
  const y = (await matched.boundingBox())!.y;
  await matched.locator('h2 a').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await page.goBack();
  expect(new URL(page.url()).hash).toBe('');
  await expect.poll(async () => Math.abs((await page.locator('[data-vote-list-id="' + id + '"]').boundingBox())!.y - y)).toBeLessThan(8);
});

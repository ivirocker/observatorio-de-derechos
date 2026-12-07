import { expect, test } from './fixtures';

test('conserva una búsqueda antigua por año y grupo y muestra la fuente del recuento', async ({ page }) => {
  await page.goto('./#/parlamento?year=2020&group=grupo%3Avasco+eaj+pnv');
  // Un enlace con año seleccionado abre automáticamente los filtros adicionales.
  await expect(page.locator('.vote-more-filters')).toHaveAttribute('open', '');
  const groups = page.locator('select[name="group"]');
  await expect(groups).toHaveCount(0);
  await expect(page.locator('.vote-legacy-filter')).toContainText('Vasco (EAJ-PNV)');
  await expect(page.locator('select[name="direction"]')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText(/^[1-9][0-9.]* resultados?$/);
  await page.reload();
  await expect(page.locator('.vote-legacy-filter')).toContainText('Vasco (EAJ-PNV)');
  await expect(page.getByLabel('Año de votación')).toHaveValue('2020');
  await page.getByRole('link', { name: /esterilización (?:sin consentimiento|no consentida)/i }).click();
  const group = page.getByRole('region', { name: 'Votos por grupo parlamentario' });
  await expect(group.getByText('Vasco (EAJ-PNV)', { exact: true })).toBeVisible();
  await expect(group.getByRole('link', { name: /Fuente del recuento/ }).first()).toHaveAttribute('href', /^https:\/\/www\.congreso\.es\//);
});

test('las secciones retiradas quedan fuera de la navegación y solo se recuperan las vistas informativas aprobadas', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso', exact: true })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  await expect(nav.getByRole('link')).toHaveCount(4);
  for (const route of ['asistente', 'radar', 'panorama', 'cronologia']) {
    await expect(page.locator('header a[href="#/' + route + '"], footer a[href="#/' + route + '"], .primary-nav a[href="#/' + route + '"]')).toHaveCount(0);
    await page.goto('./#/' + route);
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  }
  for (const [route, heading] of [['acerca', 'Acerca del Observatorio'], ['metodologia', 'Metodología y criterios'], ['fuentes', 'Fuentes y fiabilidad']] as const) {
    await page.goto('./#/' + route);
    await expect(page.getByRole('heading', { name: heading, exact: true, level: 1 })).toBeVisible();
    await expect(nav.getByRole('link')).toHaveCount(4);
  }
  await nav.getByRole('link', { name: 'Votaciones', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso' })).toBeVisible();
});

test('la lista conserva los votos del Congreso cuando falla el inventario parlamentario', async ({ page }) => {
  await page.route('**/data/parliamentary/index.json', (route) => route.fulfill({ status: 503 }));
  await page.goto('./#/parlamento?q=articulo+49');
  await expect(page.getByText('Una de las fuentes de datos no está disponible.', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución' }).click();
  await expect(page.getByRole('heading', { name: 'Resultado de la votación' })).toBeVisible();
  await expect(page.getByText('312', { exact: true })).toBeVisible();
});


test('retira el selector de legislatura y permite limpiar el criterio de un enlace anterior', async ({ page }) => {
  await page.goto('./#/parlamento?year=2020&legislature=XV');
  const filters = page.locator('.vote-more-filters');
  await expect(filters).toHaveAttribute('open','');
  await expect(filters.locator('select[name="legislature"]')).toHaveCount(0);
  await expect(filters.getByText('Esta búsqueda antigua limita las votaciones a la legislatura XV.')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('0 resultados');
  await filters.getByRole('button',{name:'Quitar filtro antiguo'}).click();
  await expect(page).toHaveURL(/#\/parlamento\?year=2020$/);
  await expect(filters.locator('.vote-legacy-filter')).toHaveCount(0);
  await expect(filters.getByLabel('Año de votación')).toHaveValue('2020');
  await expect(page.getByRole('status')).toHaveText(/^[1-9][0-9.]* resultados?$/);
  await filters.getByLabel('Situación jurídica').selectOption('in-force');
  await expect(page).toHaveURL(/year=2020&legal=in-force$/);
  await expect(filters.getByLabel('Situación jurídica')).toHaveValue('in-force');
});

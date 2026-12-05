import { expect, test } from './fixtures';

test('combina el año, el grupo y el sentido de voto y muestra la fuente del recuento', async ({ page }) => {
  await page.goto('./#/parlamento?year=2020');
  // Un enlace con año seleccionado abre automáticamente los filtros adicionales.
  await expect(page.locator('.vote-more-filters')).toHaveAttribute('open', '');
  const groups = page.locator('select[name="group"]');
  await expect(groups.locator('option[value="grupo:vasco eaj pnv"]')).toHaveCount(1);
  await groups.selectOption('grupo:vasco eaj pnv');
  await page.getByLabel('Sentido del voto').selectOption('for');
  await expect(page.getByRole('status')).toHaveText(/[1-9][0-9.]* votaci/);
  await page.reload();
  await expect(groups).toHaveValue('grupo:vasco eaj pnv');
  await expect(page.getByLabel('Sentido del voto')).toHaveValue('for');
  await page.getByRole('link', { name: /esterilización (?:sin consentimiento|no consentida)/i }).click();
  const group = page.getByRole('region', { name: 'Votos por grupo parlamentario' });
  await expect(group.getByText('Vasco (EAJ-PNV)', { exact: true })).toBeVisible();
  await expect(group.getByRole('link', { name: /Fuente del recuento/ }).first()).toHaveAttribute('href', /^https:\/\/www\.congreso\.es\//);
});

test('las secciones retiradas quedan fuera de la navegación y sus rutas antiguas', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso', exact: true })).toBeVisible();
  await expect(page.locator('header a, footer a')).toHaveCount(3);
  for (const route of ['asistente', 'radar', 'panorama', 'comparador', 'cronologia', 'novedades', 'seguimiento', 'metodologia', 'fuentes', 'avisos']) {
    await page.goto('./#/' + route);
    await expect(page.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
  }
  await page.getByRole('link', { name: 'Volver a las votaciones' }).click();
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

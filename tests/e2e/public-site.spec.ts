import { expect, test } from './fixtures';

const record = 'Reforma del artículo 49 de la Constitución';

test('abre, filtra y recarga una ficha oficial bajo la ruta de Pages', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Derechos en España, documentados.' })).toBeVisible();
  await page.getByRole('link', { name: 'Consultar el catálogo' }).click();
  await page.getByRole('searchbox').fill('sin coincidencia');
  await expect(page.getByText('No hay fichas que coincidan con la búsqueda.')).toBeVisible();
  await page.getByRole('searchbox').fill('BOE-A-2024-3099');
  await page.getByRole('link', { name: record }).click();
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Antes y después' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Votaciones parlamentarias' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución Española', exact: true }).last())
    .toHaveAttribute('href', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2024-3099');
  await page.reload();
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
  await expect(page.getByText('Pendiente de evaluación', { exact: true })).toBeVisible();
});

test('la ficha móvil cabe en 360 px y el tema persiste', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./#/cambios/reforma-articulo-49-2024');
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const theme = page.getByRole('button', { name: 'Modo oscuro' });
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
});

test('muestra el fallo del catálogo y permite reintentar', async ({ page }) => {
  const pattern = '**/data/manifest.json';
  await page.route(pattern, (route) => route.fulfill({ status: 503 }));
  await page.goto('./');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.unroute(pattern);
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.getByRole('heading', { name: 'Derechos en España, documentados.' })).toBeVisible();
  await page.goto('./#/cambios/desconocido');
  await expect(page.getByRole('heading', { name: 'Ficha no encontrada' })).toBeVisible();
});

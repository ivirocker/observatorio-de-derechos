import { expect, test } from './fixtures';

test('Fuentes distingue conexión de fallo del catálogo y no muestra falsos ceros', async ({ page }) => {
  const sources = ['**/data/manifest.json', '**/data/parliamentary/index.json', '**/data/congress/index.json'];
  for (const source of sources) await page.route(source, route => route.fulfill({ status: 503 }));
  await page.goto('./#/fuentes');
  const main = page.getByRole('main');
  await expect(main.getByText('Con conexión a internet.', { exact: true })).toBeVisible();
  await expect(main.getByText('No se han podido cargar los datos del catálogo de votaciones.', { exact: true })).toBeVisible();
  await main.getByText('Cobertura y calidad de los datos', { exact: true }).click();
  await expect(main.getByText('No se pueden confirmar los recuentos sin los datos del catálogo.', { exact: true })).toBeVisible();
  await expect(main.getByText('Votaciones disponibles en la web', { exact: true })).toHaveCount(0);
  await expect(main.getByText('Total de votaciones registradas para evaluar su inclusión', { exact: true })).toHaveCount(0);
  await expect(main.getByText('Iniciativas localizadas', { exact: true })).toBeVisible();
  for (const source of sources) await page.unroute(source);
  await page.reload();
  await main.getByText('Cobertura y calidad de los datos', { exact: true }).click();
  await expect(main.getByText('Votaciones disponibles en la web', { exact: true }).locator('+ dd')).toHaveText(/^[1-9][\d.]*$/);
  await expect(main.getByText('Iniciativas localizadas', { exact: true }).locator('+ dd')).toHaveText(/^[1-9][\d.]*$/);
  await expect(main.getByText('Expedientes con detalle recuperado', { exact: true }).locator('+ dd'))
    .toContainText('seleccionados para obtener su detalle');
});

test('la metodología distingue la comparación de grupos de los efectos jurídicos de una ficha', async ({ page }) => {
  await page.goto('./#/metodologia');
  await expect(page.getByRole('heading', { name: 'Qué compara la aplicación', exact: true })).toBeVisible();
  await expect(page.getByText('En Comparar puedes contrastar los votos de los grupos parlamentarios.', { exact: false })).toBeVisible();
  await expect(page.getByText('Las fichas enlazan las fuentes y distinguen las propuestas de los cambios efectivos.', { exact: false })).toBeVisible();
});

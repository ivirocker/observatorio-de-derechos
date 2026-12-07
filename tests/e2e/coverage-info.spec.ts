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
  await expect(main.getByText('Votaciones registradas para valorar su inclusión', { exact: true })).toHaveCount(0);
  await main.getByText('Ver detalle de cobertura y revisión', { exact: true }).click();
  await expect(main.getByText('Iniciativas localizadas', { exact: true })).toBeVisible();
  for (const source of sources) await page.unroute(source);
  await page.reload();
  await main.getByText('Cobertura y calidad de los datos', { exact: true }).click();
  await expect(main.getByText('Votaciones disponibles en la web', { exact: true }).locator('+ dd')).toHaveText(/^[1-9][\d.]*$/);
  await main.getByText('Ver detalle de cobertura y revisión', { exact: true }).click();
  await expect(main.getByText('Iniciativas localizadas', { exact: true }).locator('+ dd')).toHaveText(/^[1-9][\d.]*$/);
  await expect(main.getByText('Expedientes con detalle recuperado', { exact: true }).locator('+ dd'))
    .toContainText('seleccionados');
});

test('la metodología distingue la comparación de grupos de los efectos jurídicos de una ficha', async ({ page }) => {
  await page.goto('./#/metodologia');
  await expect(page.getByRole('heading', { name: 'Qué compara la aplicación', exact: true })).toBeVisible();
  await expect(page.getByText('En Comparar puedes contrastar los votos de los grupos parlamentarios.', { exact: false })).toBeVisible();
  await expect(page.getByText('Las fichas enlazan las fuentes y distinguen las propuestas de los cambios efectivos.', { exact: false })).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) test('Cobertura anual y temática sin extrapolar el universo (' + colorScheme + ')', async ({ page }) => {
  const width = colorScheme === 'light' ? 320 : 390;
  await page.setViewportSize({ width, height: 840 });
  await page.emulateMedia({ colorScheme });
  await page.route('**/data/parliamentary-coverage.json', route => route.fulfill({ json: {
    schemaVersion: 1, scopeStart: '2020-01-01', lastAttempt: '2026-12-07', status: 'partial', congressInitiativesLocated: 40,
    lastSuccess: '2026-12-06', sessionsLocated: 10, sessionsProcessed: 4, dossiersLocated: 2, dossiersProcessed: 1, pending: 6,
    breakdown: [
      { chamber: 'congress', year: '2025', located: 23, processed: 7, errors: 2 },
      { chamber: 'senate', year: '2025', located: 999, processed: 998, errors: 1 },
      { chamber: 'senate', year: '2020', located: 10, processed: 0, errors: 5 },
    ],
  } }));
  await page.goto('./#/fuentes');
  await page.getByText('Cobertura y calidad de los datos', { exact: true }).click();
  await page.getByText('Ver detalle de cobertura y revisión', { exact: true }).click();
  const annual = page.getByRole('region', { name: 'Cobertura por año y materia', exact: true });
  const year = annual.getByRole('combobox', { name: 'Año de cobertura' });
  await year.selectOption('2025');
  await expect(annual.getByText('Adquisición · votaciones localizadas', { exact: true }).locator('+ dd')).toHaveText('23');
  await expect(annual.getByText('Adquisición · resultados recuperados', { exact: true }).locator('+ dd')).toHaveText('7');
  await expect(annual.getByText('16 votaciones localizadas sin resultado recuperado', { exact: false })).toBeVisible();
  await expect(annual.getByText('no se calcula un porcentaje de cobertura', { exact: false })).toBeVisible();
  const total = Number(await annual.getByText('Publicación · fichas del catálogo cargado', { exact: true }).locator('+ dd').textContent());
  expect(total).toBeGreaterThan(0);
  const table = annual.getByRole('table');
  await expect(table).toBeVisible();
  const [published, reviewed] = await table.locator('tbody tr').evaluateAll(rows => rows.reduce(([published, reviewed], row) => {
    const cells = row.querySelectorAll('td');
    return [published + Number(cells[0]?.textContent), reviewed + Number(cells[1]?.textContent)];
  }, [0, 0]));
  expect(published).toBe(total);
  expect(reviewed).toBeLessThanOrEqual(published);
  await expect(annual.getByRole('link', { name: 'Consultar las fichas de 2025 en Votaciones' })).toHaveAttribute('href', /year=2025/);
  await year.selectOption('2020');
  await expect(annual.getByText('Adquisición · votaciones localizadas', { exact: true }).locator('+ dd')).toHaveText('Sin dato para este año');
  await expect(annual.getByText('Esto no significa que no hubiera votaciones.', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
});

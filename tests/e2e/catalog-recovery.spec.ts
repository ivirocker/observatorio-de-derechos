import { expect, test } from './fixtures';

const sources = ['manifest.json', 'parliamentary/index.json', 'congress/index.json'];
const pattern = (source: string) => '**/data/' + source;
const title = 'Reducción de la jornada laboral a 37,5 horas';

test.use({ serviceWorkers: 'block' });

test('reintenta solo la fuente incompleta sin recargar, alterar filtros o cerrar el desplegable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.route(pattern('congress/index.json'), route => route.fulfill({ status: 503 }));
  const requests: string[] = [];
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    for (const source of sources) if (path.endsWith('/data/' + source)) requests.push(source);
  });
  const result = '1 resultado';
  await page.goto('./#/parlamento?q=articulo+49&year=2024');
  const notice = page.locator('.pwa-bar');
  await expect(notice).toContainText('Datos parciales.');
  await expect(notice).toContainText('No se pudo cargar: registro automático del Congreso.');
  await expect(page.getByText(result, { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución' })).toBeVisible();
  await page.locator('.vote-more-filters summary').click();
  await expect(page.locator('.vote-more-filters')).toHaveJSProperty('open', false);
  await page.locator('.vote-more-filters summary').click();
  await expect(page.getByLabel('Año de votación')).toHaveValue('2024');
  await page.unroute(pattern('congress/index.json'));
  await page.evaluate(() => { document.documentElement.dataset.sameDocument = 'yes'; });
  requests.length = 0;
  await notice.getByRole('button', { name: 'Reintentar carga de datos' }).click();
  await expect(notice.getByText(/^Datos parciales/)).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-same-document', 'yes');
  await expect(page.getByLabel('Año de votación')).toHaveValue('2024');
  await expect(page.getByRole('searchbox', { name: 'Asunto o expediente' })).toHaveValue('articulo 49');
  expect(requests).toEqual(['congress/index.json']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('mantiene el último registro válido en memoria si no se puede guardar una copia persistente', async ({ page }) => {
  await page.addInitScript(() => {
    const original = CacheStorage.prototype.open;
    CacheStorage.prototype.open = function (name) {
      return name === 'observatorio-congress-v1' ? Promise.reject(new Error('Almacenamiento restringido')) : original.call(this, name);
    };
  });
  await page.goto('./#/parlamento');
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso' })).toBeVisible();
  await page.route(pattern('congress/index.json'), route => route.fulfill({ status: 503 }));
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  const notice = page.locator('.pwa-bar');
  await expect(notice).toContainText('Copia del registro del Congreso');
  await expect(notice.getByText(/^Datos parciales/)).toHaveCount(0);
  await page.unroute(pattern('congress/index.json'));
  await notice.getByRole('button', { name: 'Reintentar carga de datos' }).click();
  await expect(notice.getByText(/^Copia del registro del Congreso/)).toHaveCount(0);
});

test('Mi espacio y el borrador local funcionan con las tres fuentes no disponibles', async ({ page }) => {
  await page.goto('./#/parlamento?q=121%2F000058&year=2025');
  await page.getByRole('button', { name: /Guardar en favoritos:/ }).click();
  await page.getByRole('button', { name: 'Guardar búsqueda', exact: true }).click();
  await page.getByRole('link', { name: 'Mi espacio' }).click();
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await page.evaluate(async () => {
    localStorage.removeItem('observatorio-parliamentary-v1');
    await caches.delete('observatorio-congress-v1');
  });
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => { throw new DOMException('Almacenamiento restringido', 'SecurityError'); };
  });
  let release = () => {};
  const wait = new Promise<void>(resolve => { release = resolve; });
  for (const source of sources) await page.route(pattern(source), async route => {
    await wait;
    await route.fulfill({ status: 503 });
  });
  await page.reload();
  try {
    await expect(page.getByRole('heading', { name: 'Mi espacio', exact: true })).toBeVisible();
    await expect(page.getByText('Cargando las fichas. Ya puedes gestionar tus preferencias.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Votaciones favoritas (1)' })).toBeVisible();
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Búsquedas guardadas (1)' })).toBeVisible();
    await page.getByText('Gestionar mis datos', { exact: true }).click();
    await expect(page.getByRole('button', { name: 'Exportar preferencias' })).toBeEnabled();
  } finally { release(); }
  await expect(page.locator('.pwa-bar')).toContainText('No se pudo cargar: catálogo normativo, inventario parlamentario, registro automático del Congreso.');

  await page.goto('./#/avisos?vote=congreso-xv-130-10');
  await expect(page.getByText('No se ha podido identificar la ficha.', { exact: false })).toBeVisible();
  await page.getByLabel('Tipo de aviso').selectOption({ label: 'Cobertura o funcionamiento' });
  await page.getByLabel('Descripción', { exact: true }).fill('No se ha podido recuperar el catálogo completo.');
  await page.getByRole('button', { name: 'Preparar aviso' }).click();
  await expect(page.getByLabel('Texto para revisar')).toHaveValue(/Corte del catálogo: No disponible/);
  await expect(page.getByLabel('Texto para revisar')).not.toHaveValue(/Referencia:/);
  await expect(page.getByText('El Observatorio todavía no ha recibido el aviso.', { exact: false })).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Abrir borrador en GitHub' })).toBeDisabled();
});

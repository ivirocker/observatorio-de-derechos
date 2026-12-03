import { expect, test } from './fixtures';

test('filtra por fechas y partido acreditado y abre el desglose de una votación', async ({ page }) => {
  await page.goto('./#/cambios');
  await page.getByLabel('Publicado desde').fill('2020-12-17');
  await page.getByLabel('Publicado hasta').fill('2020-12-17');
  await page.getByLabel('Partido documentado').selectOption({ label: 'Partido Nacionalista Vasco (EAJ-PNV)' });
  await expect(page.getByRole('status')).toHaveText('1 resultado');
  await expect(page).toHaveURL(/from=2020-12-17/);
  await page.reload();
  await page.getByRole('link', { name: /Supresión de la excepción penal/ }).click();
  await page.getByText('Ver desglose por grupo', { exact: true }).click();
  await expect(page.getByText('Grupo Parlamentario Vasco (EAJ-PNV)', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Detalle del voto de conjunto sobre la supresión de la excepción penal' }).first())
    .toHaveAttribute('href', /Votacion016\/VOT_20201120105230\.pdf/);
});

test('radar separa propuesta y vigencia, y un fallo de la muestra deja las fichas disponibles', async ({ page }) => {
  await page.goto('./#/radar');
  await expect(page.getByRole('link', { name: 'Expediente 121/000106 del Congreso' })).toBeVisible();
  await expect(page.getByText('Propuesta caducada', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reglamento del Congreso, artículo 207' })).toHaveAttribute('href', /BOE-A-1982-5196#a207$/);
  const pick = page.getByLabel('Estado documental');
  await pick.selectOption('Propuestas');
  await expect(page.getByRole('heading', { name: 'Normas publicadas' })).toHaveCount(0);
  await pick.selectOption('Normas vigentes en la revisión');
  await expect(page.getByRole('heading', { name: 'Normas publicadas' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Expediente 121/000106 del Congreso' })).toHaveCount(0);
  const contracts = page.locator('a[href="#/cambios/causalidad-contrato-temporal-2021"]');
  await expect(contracts).toHaveCount(0);
  await pick.selectOption('Otras normas publicadas');
  await expect(contracts).toBeVisible();
  await page.route('**/data/radar.json', (route) => route.fulfill({ status: 503 }));
  await page.goto('./?auditoria=radar#/radar');
  await expect(page.getByRole('alert')).toContainText('No se pudo consultar la muestra');
  await expect(page.getByRole('heading', { name: 'Normas publicadas' })).toBeVisible();
});

test('asistente compartible explica impactos opuestos y señala insuficiencia sin depender de IA', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => { requests.push(request.url()); });
  await page.goto('./#/asistente?id=gastos-agencia-arrendador-2023');
  await page.getByLabel('Colectivo').selectOption('arrendatarios-arrendador-persona-fisica');
  await expect(page.getByRole('status')).toContainText('Ganancia');
  await expect(page.getByText('Ausente', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(/collective=arrendatarios-arrendador-persona-fisica/);
  await page.reload();
  await expect(page.getByLabel('Colectivo')).toHaveValue('arrendatarios-arrendador-persona-fisica');
  await page.getByLabel('Colectivo').selectOption('arrendadores-persona-fisica');
  await expect(page.getByRole('status')).toContainText('Pérdida');
  await page.goto('./#/asistente?id=reforma-articulo-49-2024&collective=personas-con-discapacidad');
  await expect(page.getByRole('status')).toContainText('Información insuficiente');
  expect(requests.every((url) => new URL(url).hostname === '127.0.0.1')).toBe(true);
});

test('permite guardar, recuperar y quitar temas en el navegador', async ({ page }) => {
  await page.goto('./#/seguimiento');
  const topic = page.getByRole('checkbox', { name: /Vivienda/ });
  await topic.check();
  await expect(page.getByRole('link', { name: /Gastos de gestión/ })).toBeVisible();
  await page.reload();
  await expect(topic).toBeChecked();
  await topic.uncheck();
  await expect(page.getByText('Marca un tema para ver sus fichas.')).toBeVisible();
});

test('el seguimiento conserva la selección durante la navegación si se bloquea el almacenamiento', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('Bloqueado'); }; });
  await page.goto('./#/seguimiento');
  await page.getByRole('checkbox', { name: /Vivienda/ }).check();
  await expect(page.getByText(/El navegador restringe el almacenamiento/)).toBeVisible();
  await page.getByRole('link', { name: 'Metodología', exact: true }).click();
  await page.getByRole('link', { name: 'Seguir temas', exact: true }).click();
  await expect(page.getByRole('checkbox', { name: /Vivienda/ })).toBeChecked();
});

test('muestra la rectificación real, la fiabilidad y un borrador de aviso con referencia oficial', async ({ page }) => {
  await page.goto('./#/fuentes');
  await expect(page.getByRole('heading', { name: 'Fiabilidad del corte' })).toBeVisible();
  await expect(page.getByText(/La etiqueta anterior la identificaba como Ley Orgánica 2\/2020/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Registro del corte 2026-12-02.3' })).toBeVisible();
  await page.goto('./#/cambios/esterilizacion-no-consentida-2020');
  await page.getByRole('link', { name: 'Avisar de un error en la ficha' }).click();
  await page.getByLabel('Descripción del posible error').fill('Comprobar el objeto de la votación de conjunto.');
  await page.getByLabel('Enlace a la evidencia (opcional)').fill('https://www.boe.es/buscar/doc.php?id=BOE-A-2020-16345');
  await page.getByRole('button', { name: 'Preparar aviso' }).click();
  await expect(page.getByLabel('Texto para revisar')).toHaveValue(/BOE-A-2020-16345/);
  await expect(page.getByRole('status')).toContainText('todavía no ha recibido el aviso');
});

test('el tablón permite compartir un lote real y navegar a los sumarios del intervalo', async ({ page }) => {
  await page.goto('./#/novedades');
  await page.getByLabel('Semana de consulta').selectOption('2026-12-02');
  await expect(page).toHaveURL(/week=2026-12-02/);
  await page.reload();
  await expect(page.getByLabel('Semana de consulta')).toHaveValue('2026-12-02');
  await expect(page.getByText('6 sumarios consultados, 66 disposiciones candidatas y 0 comparaciones de redacción.')).toBeVisible();
  await page.getByText('Ver candidatos y fuentes por día', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Ver fuente de la fecha' }).first())
    .toHaveAttribute('href', 'https://www.boe.es/datosabiertos/api/boe/sumario/20261126');
  await expect(page.getByRole('link', { name: 'Registro del corte 2026-12-02.3' })).toBeVisible();
});

test('avisa de que la actualización semanal es antigua y conserva los datos y la revisión editorial', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-15T12:00:00Z'));
  await page.goto('./#/novedades');
  const freshness = page.getByText('Última actualización semanal válida del BOE');
  await expect(freshness).toBeVisible();
  await expect(page.getByText(/Los datos semanales del BOE están desactualizados/)).toBeVisible();
  await expect(page.getByText(/Los posibles efectos sobre derechos.*pendientes de revisión jurídica/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver registro y fuentes de la actualización' })).toBeVisible();
});

test('si falla la lectura del estado operativo mantiene visible el lote validado', async ({ page }) => {
  await page.route('**/data/weekly/index.json', (route) => route.fulfill({ json: {
    schemaVersion: 1, batches: ['2026-12-02'], status: 'status.json',
  } }));
  await page.route('**/data/weekly/status.json', (route) => route.fulfill({ status: 503 }));
  await page.goto('./#/novedades');
  await expect(page.getByText(/El registro de reintentos no está disponible/)).toBeVisible();
  await expect(page.getByText(/6 sumarios consultados/)).toBeVisible();
});

test('el tablón muestra la recuperación y el estado editorial de IA con el lote original disponible', async ({ page }) => {
  const end = '2026-12-02';
  const capturedAt = '2026-12-03T10:18:10.634Z';
  await page.route('**/data/weekly/index.json', (route) => route.fulfill({ json: {
    schemaVersion: 1, batches: [end], status: 'status.json',
  } }));
  await page.route('**/data/weekly/status.json', (route) => route.fulfill({ json: {
    schemaVersion: 1, recordedAt: capturedAt, runId: '274',
    rechecks: [{ end, attemptedAt: capturedAt, result: 'partial', snapshotAt: capturedAt }],
    ai: [{ selection: { id: 'semanal-' + 'a'.repeat(64), publishedOn: '2026-11-26', modifyingId: 'BOE-A-2026-1234',
      baseId: 'BOE-A-1995-25444', block: 'a6', expectedBeforeSha256: 'a'.repeat(64), expectedAfterSha256: 'b'.repeat(64) },
    status: 'pending-editorial-review', attemptedAt: capturedAt, review: { dimensions: ['deadline'], literalCitations: 2, ambiguities: 1 } }],
  } }));
  await page.route('**/data/weekly/rechecks/2026-12-02.json', async (route) => {
    const url = route.request().url().replace('/rechecks/', '/');
    const original = await route.fetch({ url });
    await route.fulfill({ json: { ...await original.json(), capturedAt } });
  });
  await page.goto('./#/novedades');
  const operations = page.getByRole('region', { name: 'Seguimiento de la actualización' });
  await expect(operations.getByText(/Quedan consultas pendientes/)).toBeVisible();
  await expect(operations.getByText(/1 borrador pendiente de revisión editorial/)).toBeVisible();
  await expect(operations.getByRole('link', { name: 'Ver evidencia del reintento' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver registro y fuentes de la actualización' })).toBeVisible();
});


test('la recuperación automática del historial reemplaza el aviso de fallo', async ({ page }) => {
  const archive = '**/data/releases/*/manifest.json';
  await page.route(archive, (request) => request.fulfill({ status: 503 }));
  await page.goto('./#/fuentes');
  await expect(page.getByText('No se pudo cargar el archivo.', { exact: false })).toBeVisible();
  await page.unroute(archive);
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(page.getByRole('link', { name: 'Registro del corte 2026-12-02.3' })).toBeVisible();
  await expect(page.getByText('No se pudo cargar el archivo.', { exact: false })).toHaveCount(0);
});

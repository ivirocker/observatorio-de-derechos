import type { ChangeShard } from '../../shared/model/dataset.ts';
import { expect, test } from './fixtures';

const record = 'Reforma del artículo 49 de la Constitución';

test('abre, filtra y recarga una ficha oficial bajo la ruta de Pages', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Derechos en España, documentados.' })).toBeVisible();
  await page.getByRole('link', { name: 'Explorar los derechos' }).click();
  const search = page.getByRole('searchbox', { name: 'Buscar en el catálogo' });
  await search.fill('sin coincidencia');
  await expect(page.getByText('No hay fichas que coincidan con la búsqueda.')).toBeVisible();
  await search.fill('BOE-A-2024-3099');
  await page.getByRole('link', { name: record }).click();
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Antes y después' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Votaciones parlamentarias' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución Española', exact: true }).last())
    .toHaveAttribute('href', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2024-3099');
  await page.reload();
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
  await expect(page.getByLabel('Estado y contexto de la ficha').getByText('Pendiente de evaluación', { exact: true })).toBeVisible();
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

test('un corte editorial no se muestra como publicado', async ({ page }) => {
  await page.route('**/changes/2024.json', async (route) => {
    const response = await route.fetch();
    const shard: ChangeShard = await response.json();
    const first = shard.changes[0];
    if (!first) throw new Error('Falta la ficha de prueba.');
    first.verification = {
      status: 'ambiguous', reviewedOn: first.verification.reviewedOn,
      reason: 'Evidencia contradictoria en el caso de prueba.', evidenceIds: [],
    };
    await route.fulfill({ response, json: shard });
  });
  await page.goto('./#/cambios/reforma-articulo-49-2024');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByText('Hechos verificados documentalmente')).toHaveCount(0);
});

test('muestra la cobertura parcial y permite abrir la ficha histórica de 2020', async ({ page }) => {
  await page.goto('./#/metodologia');
  await expect(page.getByRole('heading', { name: 'Cobertura histórica' })).toBeVisible();
  await expect(page.getByText(/^Sumarios recuperados:/)).toContainText('0 días sin consulta');
  await page.getByText('Ver periodos, categorías y fuentes').click();
  await expect(page.getByText(/Se comprobó la votación de conjunto del expediente 124/)).toBeVisible();
  await expect(page.getByText(/días sin diario según el calendario oficial/).last()).toBeVisible();
  await page.getByRole('link', { name: 'Ver fichas y fuentes' }).click();
  await page.getByRole('searchbox').fill('BOE-A-2020-16345');
  await page.getByRole('link', { name: 'Supresión de la excepción penal para la esterilización no consentida' }).click();
  await expect(page.getByRole('heading', { name: 'Antes y después' })).toBeVisible();
  await expect(page.getByText('348', { exact: true }).first()).toBeVisible();
});

test('distingue la convalidación parlamentaria de la publicación de la norma', async ({ page }) => {
  await page.goto('./#/cambios/creacion-ingreso-minimo-vital-2020');
  await expect(page.getByRole('heading', { name: 'Creación del ingreso mínimo vital' })).toBeVisible();
  await expect(page.getByText('Convalidación del real decreto-ley', { exact: true })).toBeVisible();
  await expect(page.getByText('297', { exact: true })).toBeVisible();
});

test('el catálogo distingue los resultados parciales de la vigencia de la norma', async ({ page }) => {
  await page.goto('./#/cambios?q=donacion+vivo&selection=normas');
  const card = page.getByRole('region', { name: 'Resultados del catálogo' }).getByRole('article').filter({ hasText: 'Permiso retribuido' });
  await expect(card.getByText('Resultado parlamentario', { exact: true })).toBeVisible();
  await expect(card.getByText('Aprobada', { exact: true })).toBeVisible();
  await expect(card.getByText('Rechazada', { exact: true })).toBeVisible();
  await expect(card.getByText('Votación parcial o de dictamen', { exact: false })).toHaveCount(2);
  await expect(card.getByText('Vigente en la fecha de revisión', { exact: true })).toBeVisible();
  const detail = card.getByRole('link', { name: /Permiso retribuido.*Abrir ficha completa/ });
  await detail.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: /Permiso retribuido/ })).toBeVisible();
});

test('muestra la publicación originaria autonómica y la evidencia parlamentaria pendiente', async ({ page }) => {
  await page.goto('./#/cambios/edad-acceso-rgi-euskadi-2022');
  await expect(page.getByRole('heading', { name: 'Descenso del umbral general de edad para acceder a la renta de garantía de ingresos vasca' })).toBeVisible();
  await expect(page.getByText('País Vasco', { exact: true })).toBeVisible();
  await expect(page.locator('time[datetime="2022-12-29"]').first()).toBeVisible();
  await expect(page.getByText('Sin votación documentada en este corte.')).toBeVisible();
});

test('muestra el resultado mixto y sus dos efectos con fuentes oficiales', async ({ page }) => {
  await page.goto('./#/cambios/gastos-agencia-arrendador-2023');
  await expect(page.getByLabel('Estado y contexto de la ficha').getByText('Mixto', { exact: true })).toBeVisible();
  const section = page.getByRole('region', { name: 'Impacto por colectivo' });
  await expect(section.getByText('Ganancia', { exact: true })).toBeVisible();
  await expect(section.getByText('Pérdida', { exact: true })).toBeVisible();
  await expect(section.getByText('Ausente', { exact: true }).first()).toBeVisible();
  await expect(section.getByText('Presente', { exact: true }).first()).toBeVisible();
  await expect(section.locator('a[href*="BOE-A-2023-12203"]').first()).toBeVisible();
  await page.getByRole('link', { name: 'Metodología', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Evaluación del impacto' })).toBeVisible();
  await expect(page.getByText(/La inteligencia artificial puede proponer observaciones/)).toBeVisible();
});

test('permite abrir la sentencia de ajustes razonables desde dos fuentes oficiales', async ({ page }) => {
  await page.goto('./#/cambios/ajustes-incapacidad-permanente-2025');
  const references = page.getByRole('heading', { name: 'Fuentes oficiales' }).locator('..');
  await expect(references.getByRole('link', { name: 'Sentencia del Tribunal de Justicia', exact: false }))
    .toHaveAttribute('href', /^https:\/\/eur-lex\.europa\.eu\//);
  await expect(references.getByRole('link', { name: 'PDF oficial del asunto C-631/22 (UE)' }))
    .toHaveAttribute('href', /^https:\/\/publications\.europa\.eu\/resource\/cellar\//);
});

test('distingue la iniciativa y la ejecución de la aprobación y de los votos', async ({ page }) => {
  await page.goto('./#/cambios/supresion-voto-rogado-2022');
  const acts = page.getByRole('region', { name: 'Actuaciones documentadas' });
  await expect(acts.getByText('Iniciativa legislativa', { exact: true })).toBeVisible();
  await expect(acts.getByText('Aprobación de la disposición', { exact: true })).toBeVisible();
  await expect(acts.getByText('Ejecución', { exact: true })).toBeVisible();
  await expect(acts.getByText('Junta Electoral Central', { exact: false }).first()).toBeVisible();
  await expect(acts.locator('a[href*="BOE-A-2023-8463"]')).toBeVisible();
  const votes = page.getByRole('region', { name: 'Votaciones parlamentarias' });
  await expect(votes.getByText('339', { exact: true })).toBeVisible();
  await expect(votes.getByRole('article').filter({ hasText: 'Senado de España' })).toContainText('Votación parcial o de dictamen');
});

test('la metodología y la ficha distinguen pruebas documentales de incertidumbre interpretativa', async ({ page }) => {
  await page.goto('./#/metodologia');
  await expect(page.getByRole('heading', { name: 'Verificación documental' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Incertidumbre interpretativa' })).toBeVisible();
  await expect(page.getByText(/Los recuentos describen lo que se ha revisado/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Historial de correcciones y cobertura por fuente' })).toHaveAttribute('href', '#/fuentes');
  await page.goto('./#/cambios/reforma-articulo-49-2024');
  const status = page.getByLabel('Estado y contexto de la ficha');
  await expect(status.getByText('Hechos verificados documentalmente')).toBeVisible();
  await expect(status.getByText('Evaluación sin resolver')).toBeVisible();
  await expect(page.getByText('Grupo Parlamentario Popular y Grupo Parlamentario Socialista')).toBeVisible();
});

test('mantiene el catálogo disponible si fallan las novedades semanales', async ({ page }) => {
  await page.route('**/data/weekly/index.json', (route) => route.fulfill({ status: 503 }));
  await page.goto('./');
  const news = page.getByRole('region', { name: 'Novedades' });
  await expect(news.getByText('En este momento no se pueden consultar las novedades.')).toBeVisible();
  await page.getByRole('link', { name: 'Explorar los derechos' }).click();
  await expect(page.getByRole('link', { name: record })).toBeVisible();
});

test('abre el tablón de novedades desde el artefacto de Pages', async ({ page }) => {
  const response = page.waitForResponse('**/data/weekly/index.json');
  await page.goto('./');
  expect((await response).ok()).toBe(true);
  const news = page.getByRole('region', { name: 'Novedades' });
  await expect(news.getByText(/primera actualización semanal|sumarios consultados/)).toBeVisible();
});

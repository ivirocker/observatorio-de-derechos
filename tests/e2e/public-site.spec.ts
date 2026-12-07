import type { Page } from '@playwright/test';
import type { ChangeShard } from '../../shared/model/dataset.ts';
import { voteTopicEntries } from '../../shared/model/vote-topics.ts';
import { expect, test } from './fixtures';

const record = 'Reforma del artículo 49 de la Constitución';
const votePath = './#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49';

const topicPanel = (page: Page) => page.locator('.topic-picker');
const selectedTopic = (page: Page) => topicPanel(page).locator('[data-topic-current]');
const topicOption = (page: Page, id: string) => topicPanel(page).locator('button[data-topic="' + id + '"]');
async function openTopicPanel(page: Page) {
  const panel = topicPanel(page);
  if (!await panel.evaluate((node: HTMLDetailsElement) => node.open)) await panel.locator('summary').click();
}
async function chooseTopic(page: Page, id: string) {
  await openTopicPanel(page);
  await topicOption(page, id).click();
  await expect(topicPanel(page)).toHaveJSProperty('open', false);
}

test('abre, filtra y recarga una ficha oficial bajo la ruta de Pages', async ({ page }) => {
  const response = await page.goto('./');
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso' })).toBeVisible();
  await expect(page.getByText('Lo que votan. Lo que te afecta.', { exact: true })).toBeVisible();
  await page.getByText('Más filtros', { exact: true }).click();
  const search = page.getByRole('searchbox', { name: 'Asunto o expediente' });
  await search.fill('sin coincidencia');
  await expect(page.getByText('El catálogo aún no tiene fichas que coincidan con esta búsqueda.', { exact: false })).toBeVisible();
  await search.fill('BOE-A-2024-3099');
  await page.getByLabel('Año de votación').selectOption('2024');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await page.reload();
  await expect(search).toHaveValue('BOE-A-2024-3099');
  await expect(page.getByLabel('Año de votación')).toHaveValue('2024');
  await page.getByRole('link', { name: record }).click();
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Consultar el acta oficial' })).toHaveAttribute('href', /^https:\/\/www\.congreso\.es\//);
  await page.reload();
  await expect(page.getByRole('heading', { name: record, exact: true })).toBeVisible();
});

test('muestra el fallo de las dos fuentes y permite reintentar', async ({ page }) => {
  const patterns = ['**/data/manifest.json', '**/data/parliamentary/index.json', '**/data/congress/index.json'];
  for (const pattern of patterns) await page.route(pattern, (route) => route.fulfill({ status: 503 }));
  await page.goto('./');
  await expect(page.getByRole('alert')).toBeVisible();
  for (const pattern of patterns) await page.unroute(pattern);
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.getByRole('heading', { name: 'Votaciones del Congreso' })).toBeVisible();
  await page.goto('./#/parlamento/votaciones/desconocido');
  await expect(page.getByRole('heading', { name: 'Votación no encontrada' })).toBeVisible();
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
  await page.goto(votePath);
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Votación no disponible' })).toBeVisible();
  await expect(page.getByText('Hechos verificados documentalmente')).toHaveCount(0);
});

test('los enlaces históricos abren las votaciones vinculadas y excluyen las votaciones del Senado', async ({ page }) => {
  await page.goto('./#/cambios/reforma-articulo-49-2024');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await expect(page.getByRole('link', { name: record })).toHaveAttribute('href', new RegExp(votePath.slice(2) + '\\?volver='));
  await page.goto('./#/iniciativas/congreso-xiv-130-000085');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await expect(page.locator('.vote-card')).toHaveCount(1);
  await expect(page.locator('.vote-card h2')).not.toContainText('tramitación');
  await page.goto('./#/cambios/revalorizacion-pensiones-ipc-2021');
  await expect(page.getByText('Este expediente no tiene votaciones del Congreso documentadas en el corte.')).toBeVisible();
  await page.goto('./#/parlamento/votaciones/voto-senado-2024-01-25-articulo-49');
  await expect(page.getByRole('heading', { name: 'Votación no encontrada' })).toBeVisible();
  await page.goto('./#/parlamento?year=2021');
  await expect(page.getByText('garantía del poder adquisitivo de las pensiones', { exact: false })).toHaveCount(0);
});

test('el filtro temático combina año y búsqueda, se conserva al volver y muestra el tema en la ficha', async ({ page }) => {
  await page.goto('./');
  const topic = topicPanel(page);
  const year = page.getByLabel('Año de votación');
  const search = page.getByRole('searchbox', { name: 'Asunto o expediente' });
  await expect(topic).toBeVisible();
  await expect(year).toBeHidden();
  await expect(search).toBeHidden();
  await page.getByText('Más filtros', { exact: true }).click();
  await expect(year).toBeVisible();
  await expect(search).toBeVisible();
  await year.selectOption('2024');
  await search.fill('BOE-A-2024-3099');
  await openTopicPanel(page);
  await expect(topicOption(page, '')).toHaveAccessibleName('Todos los temas, 1 votación');
  await openTopicPanel(page);
  await expect(topicOption(page, 'igualdad-y-no-discriminacion')).toHaveAccessibleName('Igualdad y discapacidad, 1 votación');
  await expect(topicOption(page, 'vivienda')).toHaveAccessibleName('Vivienda, 0 votaciones');
  await chooseTopic(page, 'igualdad-y-no-discriminacion');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await expect(page.getByRole('link', { name: record })).toBeVisible();
  await chooseTopic(page, 'vivienda');
  await expect(page.getByText('No hay votaciones documentadas con estos filtros.')).toBeVisible();
  await openTopicPanel(page);
  await expect(topicOption(page, 'igualdad-y-no-discriminacion')).toHaveAccessibleName('Igualdad y discapacidad, 1 votación');
  await chooseTopic(page, 'igualdad-y-no-discriminacion');
  await page.getByRole('link', { name: record }).click();
  await expect(page.locator('.vote-topic-mark').getByText('Igualdad y discapacidad', { exact: true })).toBeVisible();
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Votaciones', exact: true }).click();
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', 'igualdad-y-no-discriminacion');
  await expect(year).toHaveValue('2024');
  await expect(search).toHaveValue('BOE-A-2024-3099');
  await page.getByRole('link', { name: 'Borrar filtros' }).click();
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', '');
  await expect(year).toHaveValue('');
  await expect(year).toBeHidden();
});

test('los accesos rápidos por temas sincronizan selección, recuento y filtros adicionales', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('./#/parlamento?q=121%2F000058&year=2025');
  const shortcuts = page.getByRole('group', { name: 'Accesos rápidos', exact: true });
  const topic = topicPanel(page);
  const labor = shortcuts.locator('[data-topic="laboral"]');
  const housing = shortcuts.locator('[data-topic="vivienda"]');
  await expect(shortcuts).toBeHidden();
  await expect(selectedTopic(page)).toHaveText('Todos los temas');
  await expect(topic.locator('summary')).not.toContainText(/\(\d+\)/);
  await openTopicPanel(page);
  await expect(topic.getByText('Cada número indica cuántas votaciones', { exact: false })).toHaveCount(0);
  await expect(shortcuts.getByRole('button')).toHaveCount(9);
  await expect(topic.getByRole('group', { name: 'Resto de temas', exact: true }).getByRole('button')).toHaveCount(19);
  const ids = await topic.locator('button[data-topic]').evaluateAll(buttons => buttons.map(button => button.getAttribute('data-topic')));
  expect(ids.sort()).toEqual(['', ...voteTopicEntries.map(([id]) => id)].sort());
  await expect(topic.locator('button[data-topic] svg')).toHaveCount(28);
  await expect(page.getByText('Recientes: votaciones celebradas en los últimos 7 días', { exact: false })).toBeVisible();
  await expect(labor).toHaveAccessibleName('Empleo y derechos laborales, 1 votación');
  await expect(housing).toHaveAccessibleName('Vivienda, 0 votaciones');
  await chooseTopic(page, 'laboral');
  await expect(selectedTopic(page)).toHaveText('Empleo y derechos laborales');
  await expect(topic.locator('summary')).not.toContainText(/\(\d+\)/);
  await openTopicPanel(page);
  await expect(labor).toHaveAttribute('aria-pressed', 'true');
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', 'laboral');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await expect(page.getByLabel('Año de votación')).toHaveValue('2025');
  await chooseTopic(page, 'vivienda');
  await openTopicPanel(page);
  await expect(housing).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('No hay votaciones documentadas con estos filtros.')).toBeVisible();
  await housing.click();
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', '');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await chooseTopic(page, 'laboral');
  await page.getByRole('link', { name: 'Reducción de la jornada laboral a 37,5 horas' }).click();
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Votaciones', exact: true }).click();
  await openTopicPanel(page);
  await expect(labor).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Quitar tema' }).click();
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(page.locator('select[name="direction"]')).toHaveCount(0);
});


test('la situación jurídica se filtra de forma independiente y conserva los criterios', async ({ page }) => {
  await page.goto('./#/parlamento?year=2025&topic=pensiones&legal=repealed');
  const legal = page.getByLabel('Situación jurídica', { exact: true });
  await expect(legal).toHaveValue('repealed');
  await expect(legal).toBeVisible();
  const cards = page.locator('.vote-card');
  await expect(cards.first()).toBeVisible();
  for (const card of await cards.all()) await expect(card.locator('.vote-legal-preview')).toContainText('Derogada');
  await cards.first().getByRole('heading', { level: 2 }).getByRole('link').click();
  await expect(page.locator('.vote-brief-status')).toContainText('Derogada');
  const back = page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Votaciones', exact: true });
  await expect(back).toHaveAttribute('href', /legal=repealed/);
  await back.click();
  await expect(legal).toHaveValue('repealed');
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', 'pensiones');
  await legal.selectOption('non-binding');
  await expect(cards).toHaveCount(0);
  await expect(page.getByRole('status')).toContainText('0 votaciones');
  await legal.selectOption('repealed');
  await expect(cards.first()).toBeVisible();
  await page.reload();
  await expect(legal).toHaveValue('repealed');
  await page.getByRole('link', { name: 'Borrar filtros', exact: true }).click();
  await expect(legal).toHaveValue('');
  await expect(cards.first()).toBeVisible();
});

test('la pérdida exclusiva del registro automático informa del corte parcial',async({page})=>{
  await page.route('**/data/congress/index.json',route=>route.fulfill({status:503}));
  await page.goto('./');
  await expect(page.getByRole('heading',{name:'Votaciones del Congreso'})).toBeVisible();
  await expect(page.getByText('No se ha podido cargar el registro automático del Congreso.',{exact:false})).toBeVisible();
  await expect(page.locator('.vote-card').first()).toBeVisible();
  await page.goto('./#/parlamento/votaciones/no-disponible');
  await expect(page.getByRole('heading',{name:'Votación no disponible'})).toBeVisible();
});

test('Más filtros ofrece cuatro criterios claros y permite retirar un filtro antiguo de explicación', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./#/parlamento');
  const more = page.locator('.vote-more-filters');
  await more.locator('summary').click();
  await expect(more.getByRole('combobox')).toHaveCount(3);
  await expect(more.getByRole('checkbox')).toHaveCount(0);
  await expect(more.getByRole('searchbox')).toBeVisible();
  await expect(more.getByRole('combobox', { name: 'Resultado', exact: true })).toHaveAccessibleDescription(/devolución aprobada/);
  const legal = more.getByRole('combobox', { name: 'Situación jurídica', exact: true });
  await expect(legal).toHaveAccessibleDescription(/última revisión/);
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const grid = (await more.locator('.vote-refine-grid').boundingBox())!;
    const control = (await legal.boundingBox())!;
    expect(control.width).toBeCloseTo(grid.width, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.goto('./#/parlamento?year=2025&explained=yes');
  await expect(more.locator('.vote-legacy-filter')).toContainText('cuya explicación está pendiente de completar');
  await expect(more.getByRole('checkbox')).toHaveCount(0);
  await page.reload();
  await expect(more.getByRole('button', { name: 'Mostrar todas las fichas' })).toBeVisible();
  await more.getByRole('button', { name: 'Mostrar todas las fichas' }).click();
  await expect(page).toHaveURL(/#\/parlamento\?year=2025$/);
  await expect(more.locator('.vote-legacy-filter')).toHaveCount(0);
  await expect(more.getByRole('combobox', { name: 'Año de votación' })).toHaveValue('2025');
});

test('quita cada filtro activo desde el listado sin abrir Más filtros', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('./#/parlamento?topic=pensiones&outcome=rejected&page=2&q=' + 'x'.repeat(180));
  const active = page.getByRole('region', { name: 'Filtros activos' });
  const result = page.locator('.result-count');
  await expect(result).toHaveText('0 votaciones documentadas');
  await expect(active.getByRole('button')).toHaveCount(3);
  const more = page.locator('.vote-more-filters');
  await more.locator('summary').click();
  await expect(more).toHaveJSProperty('open', false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const query = active.getByRole('button', { name: /^Quitar filtro: Búsqueda/ });
  expect((await query.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await query.focus();
  await page.keyboard.press('Enter');
  await expect(page).not.toHaveURL(/[?&](q|page)=/);
  await expect(result).toBeFocused();
  await expect(active.getByRole('button', { name: 'Quitar filtro: Pensiones', exact: true })).toBeVisible();
  await active.getByRole('button', { name: 'Quitar filtro: Resultado: Rechazada', exact: true }).click();
  await expect(page).not.toHaveURL(/[?&]outcome=/);
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', 'pensiones');
  await expect(page.locator('.vote-card').first()).toBeVisible();
  await expect(more).toHaveJSProperty('open', false);
  await active.getByRole('button', { name: 'Quitar filtro: Pensiones', exact: true }).click();
  await expect(active).toHaveCount(0);
  await expect(selectedTopic(page)).toHaveAttribute('data-topic-current', '');
});

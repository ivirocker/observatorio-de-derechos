import { expect, test } from './fixtures';

const title = 'Reducción de la jornada laboral a 37,5 horas';
const returnContext = 'Qué se votó: Devolver el proyecto al Gobierno, no aprobarlo.';
const compareName = 'Comparar: cómo votan los grupos';
const ballotUrl = './#/comparador?topic=laboral&year=2025&groups=grupo%3Apopular%2Cgrupo%3Asocialista';

test('compara grupos, conserva filtros, muestra datos exactos y vuelve a la comparación', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('./#/parlamento?topic=laboral&year=2025');
  await page.getByRole('link', { name: compareName }).click();
  await expect(page.getByRole('heading', { name: 'Cómo votan los grupos', exact: true })).toBeVisible();
  await expect(page.getByLabel('Tema', { exact: true })).toBeHidden();
  const filters = page.locator('.comparison-control').nth(1).locator('summary');
  await filters.click();
  await expect(page.getByLabel('Tema', { exact: true })).toHaveValue('laboral');
  await expect(page.getByLabel('Periodo')).toHaveValue('2025');
  await filters.click();
  await expect(page.getByText('Selecciona al menos dos grupos para comparar sus votos.')).toBeVisible();
  await page.getByText('Elegir grupos', { exact:true }).click();
  await page.getByRole('checkbox', { name: 'Popular (PP)', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Socialista (PSOE)', exact: true }).check();
  await page.getByRole('button', { name:'Ver votaciones',exact:true }).click();
  await expect(page.getByRole('heading', { name:'Votaciones, una a una' })).toBeFocused();
  const table = page.getByRole('table', { name: 'Votaciones por grupos seleccionados' });
  const row = table.getByRole('row').filter({ hasText:title });
  await expect(table).toBeVisible();
  await expect(page.getByRole('list', { name:'Comparación de votaciones' })).toHaveCount(0);
  await expect(row.getByRole('rowheader').locator('.comparison-ballot-context')).toHaveText(returnContext);
  const pp = row.getByRole('cell').nth(0);
  const psoe = row.getByRole('cell').nth(1);
  await expect(pp.locator('.comparison-position-label')).toHaveText('A favor');
  await expect(psoe.locator('.comparison-position-label')).toHaveText('En contra');
  await expect(pp.getByText('137',{exact:true})).toBeHidden();
  await pp.locator('summary').click();
  await psoe.locator('summary').click();
  await expect(pp.getByText('137',{exact:true})).toBeVisible();
  await expect(psoe.getByText('119',{exact:true})).toBeVisible();
  await expect(page.locator('.comparison-overview')).toHaveJSProperty('open',false);
  await page.getByText('Resumen por grupo y metodología',{exact:true}).click();
  await expect(page.locator('.comparison-summaries')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
  await page.reload();
  await expect(page.locator('.comparison-selected')).toContainText('PP');
  await expect(page.locator('.comparison-selected')).toContainText('PSOE');
  await row.getByRole('link').click();
  await expect(page.getByRole('heading', { name:title, exact:true })).toBeVisible();
  await page.getByRole('navigation', { name:'Navegación principal' }).getByRole('link', { name:compareName }).click();
  await expect(page.locator('.comparison-active-criteria')).toContainText('2025');
  await page.getByText('Cambiar grupos',{exact:true}).click();
  await expect(page.getByRole('checkbox', { name:'Socialista (PSOE)',exact:true })).toBeChecked();
  await page.getByRole('button', { name:'Limpiar selección' }).click();
  await expect(table).toHaveCount(0);
});

test('filtra discrepancias sin cambiar el denominador y comparte todos los criterios', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
    Object.defineProperty(navigator,'clipboard',{ configurable:true, value:{ writeText: async (value: string) => { document.documentElement.dataset.copiedComparison = value; } } });
  });
  await page.setViewportSize({ width:320,height:780 });
  await page.goto(ballotUrl);
  const filter = page.getByRole('checkbox', { name:'Solo discrepancias' });
  const status = page.locator('.comparison-result-count');
  await expect(status).toHaveText(/Los grupos discrepan en \d+ de \d+ (?:votaciones|votación) con recuento completo\./);
  const baseline = (await status.textContent())!;
  await filter.check();
  const cards = page.getByRole('list', { name:'Comparación de votaciones' });
  await expect(cards.getByRole('article').filter({ hasText:title })).toBeVisible();
  await expect(status).toHaveText(baseline+' Se muestran solo las discrepancias.');
  await expect(page.getByLabel('Enlace directo de la comparación')).toHaveCount(0);
  await page.getByRole('button',{name:'Compartir',exact:true}).click();
  await expect(page.getByText('Enlace copiado. Ya puedes compartirlo.')).toBeVisible();
  const link = (await page.locator('html').getAttribute('data-copied-comparison'))!;
  const criteria = new URLSearchParams(new URL(link).hash.split('?')[1]);
  expect(criteria.get('topic')).toBe('laboral');
  expect(criteria.get('year')).toBe('2025');
  expect(criteria.get('groups')).toBe('grupo:popular,grupo:socialista');
  expect(criteria.get('discrepancias')).toBe('1');
  await page.goto(link);
  await expect(filter).toBeChecked();
  await expect(page.locator('.comparison-selected')).toContainText('PP');
  await cards.getByRole('link',{name:title}).click();
  await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:compareName}).click();
  await expect(filter).toBeChecked();
  await filter.uncheck();
  await expect(status).toHaveText(baseline);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('si compartir y copiar no están disponibles permite copiar el enlace a mano', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:undefined});
  });
  await page.goto(ballotUrl);
  await page.getByRole('button',{name:'Compartir',exact:true}).click();
  const input = page.getByLabel('Enlace directo de la comparación');
  await expect(input).toBeFocused();
  await expect(input).toHaveValue(/topic=laboral.*year=2025/);
  expect(await input.evaluate((element: HTMLInputElement) => [element.selectionStart,element.selectionEnd])).toEqual([0,(await input.inputValue()).length]);
});

for (const [width,scheme] of [[320,'dark'],[390,'light'],[600,'dark']] as const) {
  test('lectura móvil y desglose sin confundir abstenciones y datos ausentes a '+width+' px', async ({ page },info) => {
    await page.setViewportSize({ width,height:844 });
    await page.emulateMedia({ colorScheme:scheme,reducedMotion:'reduce' });
    await page.goto(ballotUrl+'%2Cgrupo%3Avox%2Cgrupo%3Aciudadanos');
    const cards = page.getByRole('list',{name:'Comparación de votaciones'});
    await expect(cards).toBeVisible();
    await expect(page.getByRole('table',{name:'Votaciones por grupos seleccionados'})).toHaveCount(0);
    const card = cards.getByRole('article').filter({hasText:title});
    await expect(card.locator('header .comparison-ballot-context')).toHaveText(returnContext);
    const groups = card.getByRole('list',{name:'Grupos parlamentarios seleccionados'}).getByRole('listitem');
    await expect(groups).toHaveCount(4);
    await expect(groups.filter({hasText:'Popular (PP)'}).getByText('A favor',{exact:true})).toBeVisible();
    await expect(groups.filter({hasText:'Ciudadanos (Cs)'}).getByText('Sin datos completos',{exact:true})).toBeVisible();
    const counts = card.locator('.comparison-tally-groups');
    await expect(counts).toBeHidden();
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:info.outputPath('comparar-'+width+'-'+scheme+'.png')});
    await card.getByText('Ver desglose',{exact:true}).click();
    const pp = counts.getByRole('listitem').filter({hasText:'Popular (PP)'});
    await expect(pp.getByRole('definition')).toHaveText(['137','0','0']);
    await expect(pp.getByText('Abstenciones',{exact:true})).toBeVisible();
    await expect(counts.getByRole('listitem').filter({hasText:'Ciudadanos (Cs)'}).getByRole('definition')).toHaveCount(0);
    expect(await card.evaluate(element=>element.scrollWidth-element.clientWidth)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  });
}

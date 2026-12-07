import { expect, test } from './fixtures';

const title = 'Reducción de la jornada laboral a 37,5 horas';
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
  await expect(row.getByText('Qué se votó:',{exact:true})).toBeVisible();
  await expect(row).toContainText('Devolver el proyecto al Gobierno, no aprobarlo.');
  await expect(row.getByText('Devolución aprobada',{exact:true})).toBeVisible();
  await expect(page.getByRole('list', { name:'Comparación de votaciones' })).toHaveCount(0);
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
    const groups = card.getByRole('list',{name:'Grupos parlamentarios seleccionados'}).getByRole('listitem');
    await expect(groups).toHaveCount(4);
    await expect(card).toContainText('Devolver el proyecto al Gobierno, no aprobarlo.');
    await expect(page.getByText('Sin recuento completo en ninguna votación de este tema y periodo: Ciudadanos (Cs).',{exact:true})).toBeVisible();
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

test('un enlace antiguo no convierte votos sin adscripción en un grupo ni en una discrepancia', async ({page})=>{
  await page.goto('./#/comparador?groups=grupo%3Apopular%2Cgrupo%3Agrupo+sin+identificar&discrepancias=1');
  await expect(page.getByText('Selecciona al menos dos grupos para comparar sus votos.')).toBeVisible();
  await expect(page.getByText(/Se ha omitido «Grupo sin identificar» del enlace/)).toBeVisible();
  await page.getByText('Elegir grupos',{exact:true}).click();
  await expect(page.getByRole('checkbox',{name:'Grupo sin identificar',exact:true})).toHaveCount(0);
  await page.getByRole('checkbox',{name:'Socialista (PSOE)',exact:true}).check();
  await expect(page.locator('.comparison-selected li')).toHaveCount(2);
  expect(new URLSearchParams(new URL(page.url()).hash.split('?')[1]).get('groups')).toBe('grupo:popular,grupo:socialista');
});

for (const width of [390,1280]) {
  test('la paginación vuelve al título visible de resultados a '+width+' px', async ({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('./#/comparador?groups=grupo%3Apopular%2Cgrupo%3Asocialista');
    const heading=page.getByRole('heading',{name:'Votaciones, una a una'});
    const next=page.getByRole('button',{name:'Siguiente',exact:true});
    const measurement=()=>heading.evaluate(el=>{
      const bounds=el.getBoundingClientRect();
      return bounds.top>=document.querySelector('.site-header')!.getBoundingClientRect().bottom&&bounds.bottom<=innerHeight;
    });
    const first=page.getByRole(width<600?'article':'row').filter({hasText:'Violencia vicaria: enmienda de devolución del proyecto'}).last();
    await expect(first).toContainText('Devolución rechazada (tramitación)');
    await expect(first.getByText('Devolución rechazada',{exact:true})).toHaveCount(0);
    await next.click();
    await expect(page.getByRole('group',{name:'Páginas de comparación'})).toContainText('Página 2');
    await expect(heading).toBeFocused();
    await expect.poll(measurement).toBe(true);
    await page.getByRole('button',{name:'Anterior',exact:true}).click();
    await expect(page.getByRole('group',{name:'Páginas de comparación'})).toContainText('Página 1');
    await expect(heading).toBeFocused();
    await expect.poll(measurement).toBe(true);
  });
}

test('distingue cobertura anual, muestra común y filtro de discrepancias', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/comparador?groups=grupo%3Apopular%2Cgrupo%3Asocialista%2Cgrupo%3Aciudadanos');
  await expect(page.getByText(/^Se pueden comparar \d+ de \d+ votaciones del catálogo/)).toBeVisible();
  const overview=page.locator('.comparison-overview');
  await overview.locator('summary').click();
  await expect(overview.getByRole('heading',{name:'Recuentos completos por año'})).toBeVisible();
  const coverage=overview.locator('dd').filter({hasText:'votaciones del catálogo con recuento completo en todos los grupos'});
  expect(await coverage.count()).toBeGreaterThan(1);
  const before=await coverage.allTextContents();
  await page.getByRole('checkbox',{name:'Solo discrepancias'}).check();
  await expect(coverage).toHaveText(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

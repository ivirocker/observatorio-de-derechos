import { createHash } from 'node:crypto';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { expect, test } from './fixtures';

const title = 'Reducción de la jornada laboral a 37,5 horas';
const path = './#/parlamento/votaciones/congreso-xv-130-10';

test('abre el resultado de la devolución, su desglose y sus consecuencias legislativas', async ({ page }) => {
  await page.goto('./#/parlamento?q=121%2F000058&group=congreso-xv-popular&direction=for');
  await expect(page.getByRole('status')).toHaveText('1 resultado');
  await page.getByRole('link', { name: title }).click();
  await expect(page).toHaveURL(/parlamento\/votaciones\/congreso-xv-130-10\?volver=/);
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByText('Devolución aprobada', { exact: true })).toBeVisible();
  await expect(page.locator('[data-vote-effect]')).toHaveText('Efecto documentado: El proyecto quedó rechazado; este voto no redujo la jornada máxima de 40 a 37,5 horas.');
  await expect(page.getByText('Qué significaba votar a favor')).toHaveCount(0);
  await expect(page.getByText('178', { exact: true })).toBeVisible();
  const chart = page.locator('.vote-result .congress-tally-panel .vote-distribution-bar');
  await expect(chart).toBeVisible();
  const tally = page.locator('.vote-result .congress-tally-panel');
  await expect(tally.locator('dt')).toHaveText(['A favor', 'En contra', 'Abstenciones']);
  await expect(tally.locator('dd:not(.vote-percentage)')).toHaveText(['178', '170', '0']);
  await expect(tally.locator('.vote-tally-context')).toContainText('Devolver el proyecto al Gobierno, no aprobarlo');
  expect(await tally.evaluate(element => Boolean(element.querySelector('.vote-tally-context')!.compareDocumentPosition(element.querySelector('svg')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
  await expect(chart.locator('rect')).toHaveCount(2);
  await expect(page.locator('.vote-result .vote-percentage')).toHaveText(['51,1 %', '48,9 %', '0 %']);
  await expect(page.locator('.vote-result')).toContainText('348 votos contabilizados');
  await expect(page.locator('.congress-groups .group-distribution-bar').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Votos por grupo parlamentario' })).toBeVisible();
  await expect(page.getByRole('rowheader', { name: 'Republicano (ERC)', exact: true })).toBeVisible();
  await expect(page.getByRole('row', { name: /^Mixto/ })).toContainText('8');
  await expect(page.getByRole('link', { name: 'Consultar el acta oficial' })).toHaveAttribute('href', /^https:\/\/www\.congreso\.es\//);
  await page.getByText('Ver detalles', { exact: true }).click();
  await expect(page.locator('.vote-hero .vote-outcome')).toHaveText('Proyecto rechazado');
  await expect(page.locator('[data-vote-effect]')).toContainText('no redujo la jornada');
  await expect(page.locator('.citizen-comparison')).toContainText('40 h');
  await expect(page.locator('.citizen-comparison')).toContainText('37,5 h');
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Votaciones', exact: true }).click();
  await expect(page).toHaveURL(/#\/parlamento\?q=121%2F000058&group=congreso-xv-popular$/);
  await expect(page.locator('select[name="group"]')).toHaveCount(0);
  await expect(page.locator('.vote-legacy-filter')).toContainText('Popular (PP)');
  await page.getByRole('button', { name: 'Quitar criterio de grupo' }).click();
  await expect(page).toHaveURL(/#\/parlamento\?q=121%2F000058$/);
});

test('distingue tramitación, continuidad de la prestación y dos fechas del subsidio', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/congreso-15-20260929-s201-v2');
  await expect(page.locator('.vote-hero .vote-outcome')).toHaveText('Tramitación iniciada');
  await expect(page.locator('[data-vote-effect]')).toContainText('caducó al disolverse las Cortes');
  await page.goto('./#/parlamento/votaciones/congreso-xiv-imv-convalidacion-2020');
  await expect(page.locator('.vote-brief-status')).toContainText('Derogada (solo la norma original)');
  await expect(page.locator('[data-vote-effect]')).toHaveText(/Ley 19\/2021.*regula el ingreso mínimo vital/);
  await expect(page.locator('.vote-brief-sources a[href*="BOE-A-2021-21007"]')).toBeVisible();
  await page.goto('./#/parlamento/votaciones/congreso-xv-49-19');
  const effect = page.locator('[data-vote-effect]');
  await expect(effect).toContainText('Desde el 1 de noviembre de 2024, el nuevo régimen del subsidio');
  await expect(effect).toContainText('El decreto entró en vigor con carácter general el 23 de mayo de 2024');
  await expect(page.locator('.citizen-summary').getByText(/Desde el 1 de noviembre de 2024/)).toHaveCount(1);
});

test('los enlaces antiguos de grupo conservan la identidad entre legislaturas y permiten limpiar el criterio', async ({ page }) => {
  await page.goto('./#/parlamento?group=grupo%3Apopular');
  const year = page.getByRole('combobox', { name: 'Año de votación', exact: true });
  await expect(page.locator('select[name="group"]')).toHaveCount(0);
  await expect(page.locator('.vote-legacy-filter')).toContainText('Popular (PP)');
  await year.selectOption('2020');
  await expect(page.locator('.vote-card time[datetime^="2020-"]').first()).toBeVisible();
  await year.selectOption('2025');
  await expect(page.locator('.vote-card time[datetime^="2025-"]').first()).toBeVisible();

  await page.getByRole('searchbox', { name: 'Asunto o expediente' }).fill('121/000058');
  await expect(page.locator('select[name="direction"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: title })).toBeVisible();

  // Los enlaces antiguos no aplican un filtro de sentido invisible.
  await page.goto('./#/parlamento?q=121%2F000058&group=congreso-xv-popular&direction=against');
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('1 resultado');
  await page.goto('./#/parlamento?q=121%2F000058&group=grupo%3Arepublicano');
  await expect(page.locator('.vote-legacy-filter')).toContainText('Republicano (ERC)');
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Quitar criterio de grupo' }).click();
  await expect(page.locator('.vote-legacy-filter')).toHaveCount(0);
  await expect(page.getByRole('link', { name: title })).toBeVisible();
});

test('excluye mociones no vinculantes incluso si están verificadas y permite volver al catálogo',async({page})=>{
  await page.goto('./#/parlamento?q=173%2F000073&year=2025');
  await expect(page.getByRole('status')).toHaveText('0 resultados');
  await page.goto('./#/parlamento/votaciones/congreso-xv-91-3');
  await expect(page.getByRole('heading',{name:'Votación fuera del alcance del Observatorio'})).toBeVisible();
  await expect(page.locator('.vote-detail')).toHaveCount(0);
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Votaciones', exact: true }).click();
  await expect(page.locator('.vote-card').first()).toBeVisible();
});

test('excluye las votaciones del Senado y los desgloses por partido y representante de un corte válido', async ({ page }) => {
  const index = await (await page.request.get('./data/parliamentary/index.json')).json() as { dataVersion: string; sha256: string };
  const inventory = await (await page.request.get('./data/parliamentary/' + index.dataVersion + '.json')).json() as ParliamentaryInventory;
  const vote = inventory.votes.find(({ id }) => id === 'congreso-xv-130-10')!;
  const source = inventory.evidence.find(({ id }) => id === vote.officialEvidenceId)!;
  vote.parties = [{ id: 'partido-de-prueba', tallies: vote.groups[0]!.tallies, evidenceIds: [source.id], affiliationEvidenceIds: [source.id] }];
  vote.individualAvailability = 'available';
  vote.individual = [{ representativeId: 'representante-de-prueba', name: 'Representante de prueba', direction: 'for', groupId: null,
    partyId: null, evidenceIds: [source.id], affiliationEvidenceIds: [] }];
  inventory.evidence.push({ ...source, id: 'acta-senado-de-prueba', institution: 'senate', url: 'https://www.senado.es/', title: 'Acta de prueba' });
  inventory.votes.push({
    ...vote, id: 'senado-votacion-de-prueba', officialId: null, chamber: 'senate', initiativeIds: [], dossier: null,
    subject: 'Votación excluida de prueba', officialEvidenceId: 'acta-senado-de-prueba', groups: [], parties: [],
    individualAvailability: 'not-available', individual: undefined,
  });
  const body = JSON.stringify(inventory);
  await page.route('**/data/parliamentary/index.json', (route) =>
    route.fulfill({ json: { ...index, sha256: createHash('sha256').update(body).digest('hex') } }));
  await page.route('**/data/parliamentary/' + index.dataVersion + '.json', (route) =>
    route.fulfill({ contentType: 'application/json', body }));
  await page.goto('./#/parlamento?q=excluida');
  await expect(page.getByRole('status')).toHaveText('0 resultados');
  await expect(page.getByLabel('Cámara', { exact: true })).toHaveCount(0);
  await expect(page.getByLabel('Representante', { exact: true })).toHaveCount(0);
  await page.goto('./#/parlamento/votaciones/senado-votacion-de-prueba');
  await expect(page.getByRole('heading', { name: 'Votación no encontrada' })).toBeVisible();
  await page.goto(path);
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  await expect(page.locator('summary').filter({ hasText: /Votos por partido|Voto individual/ })).toHaveCount(0);
  await expect(page.getByText('Representante de prueba', { exact: true })).toHaveCount(0);
  await expect(page.getByText('partido-de-prueba', { exact: true })).toHaveCount(0);
});

test('abre la votación sin red tras descargar el corte parlamentario', async ({ page, context }) => {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByText('Copia parlamentaria sin conexión', { exact: false })).toBeVisible();
});

test('consulta una votación incorporada desde el registro oficial y la conserva sin red', async ({ page, context }) => {
  const route = './#/parlamento/votaciones/congreso-15-20260930-s202-v10';
  await page.goto(route);
  const title = page.getByRole('heading', { level: 1, name: /Violencia vicaria/ });
  await expect(title).toBeVisible();
  const groups = page.getByRole('table', { name: 'Recuento por grupo parlamentario' });
  await expect(groups.getByRole('row', { name: /^Popular/ })).toContainText('137');
  await expect(groups.getByRole('row', { name: /^VOX/ })).toContainText('32');
  await expect(page.locator('.vote-hero')).toContainText('Devolución rechazada (tramitación)');
  await expect(page.locator('.citizen-summary')).toContainText('El proyecto pudo seguir su tramitación');
  await expect(page.locator('.vote-result').getByRole('link',{name:'Consultar fuente del resultado formal'})).toHaveAttribute('href', /_notasprensa_notaId=52420/);
  await expect(page.getByRole('link', { name: /Consultar el registro oficial|Consultar las votaciones de la sesión en el Congreso|Fuente del recuento/ }).first()).toHaveAttribute('href', /^https:\/\/www\.congreso\.es\//);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(title).toBeVisible();
  await expect(groups).toBeVisible();
});

for (const width of [320, 360, 390, 800, 1440]) {
  test('ficha y desglose accesibles sin desbordamiento a ' + width + ' px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 800 ? 860 : 1000 });
    if (width === 360) await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'Votos por grupo parlamentario' })).toBeVisible();
    await expect(page.getByRole('table', { name: 'Recuento por grupo parlamentario' })).toBeVisible();
    await page.getByText('Ver detalles', { exact: true }).click();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.evaluate(async () => document.fonts.ready);
    expect(await page.locator('.congress-tally-panel dt').evaluateAll(labels => labels.map(label => {
      const range = document.createRange();
      range.selectNodeContents(label);
      return range.getClientRects().length;
    }))).toEqual([1, 1, 1]);
    if (process.env.OBSERVATORIO_CAPTURE === '1') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: info.outputPath('jornada-' + width + '.png'), fullPage: true });
    }
  });
}

test('resumen ciudadano: pensiones y autónomos distinguen decisiones y permiten navegar entre actos relacionados', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/parlamento/votaciones/congreso-xv-89-1');
  const summary = page.locator('.citizen-summary');
  await expect(summary).toContainText('rechazó la convalidación');
  await expect(summary).toContainText('decreto-ley completo');
  await expect(summary.locator('.citizen-quantity').filter({ hasText: '2,8 %' }).first()).toBeVisible();
  await expect(page.locator('.vote-more')).toHaveJSProperty('open',false);
  await page.getByRole('region',{name:'Votaciones relacionadas'}).getByRole('link', { name: /segundo decreto/ }).click();
  await expect(summary).toContainText('convalidó el real decreto-ley');
  await expect(page.getByRole('region',{name:'Votaciones relacionadas'}).getByRole('link', { name: /primer decreto/ })).toBeVisible();
  await page.goto('./#/parlamento/votaciones/congreso-xiv-196-2');
  await expect(summary).toContainText('convalidó el real decreto-ley');
  await expect(summary).toContainText('1 de enero de 2023');
  await page.getByText('Ver detalles', { exact: true }).click();
  await expect(page.locator('.citizen-timeline')).toHaveCount(0);
  await expect(page.locator('.vote-detail a[href*="congreso-xiv-196-3"]')).toHaveCount(0);

});

test('el trámite auxiliar de autónomos no reaparece mediante su ruta editorial ni por alias',async({page})=>{
  for(const id of ['congreso-xiv-196-3','congreso-14-20220825-s196-v3']){
    await page.goto('./#/parlamento/votaciones/'+id);
    await expect(page.getByRole('heading',{name:'Votación fuera del alcance del Observatorio'})).toBeVisible();
  }
  await page.goto('./#/parlamento/votaciones/congreso-xiv-196-2');
  await page.getByText('Ver detalles', { exact: true }).click();
  await expect(page.getByText('Estado de la documentación', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('region',{name:'Qué pasó después'})).toBeVisible();
  await expect(page.locator('.vote-related-context')).toHaveCount(0);
});

test('la cobertura se consulta desde Acerca del Observatorio, no en la portada',async({page})=>{
  const calls: string[] = [];
  page.on('request', request=>{if (/\/(?:parliamentary-coverage|boe-review-coverage)\.json$/.test(request.url())) calls.push(request.url());});
  await page.goto('./#/parlamento');
  const summary=page.getByText('Cobertura y calidad de los datos',{exact:true});
  await expect(page.locator('.vote-search')).toBeVisible();
  await expect(summary).toHaveCount(0);
  expect(calls).toEqual([]);

  await page.getByRole('button',{name:'Más opciones'}).click();
  await page.getByRole('dialog',{name:'Observatorio del Congreso'}).getByRole('link',{name:'Acerca del Observatorio'}).click();
  await expect(page.getByRole('heading',{name:'Acerca del Observatorio',exact:true})).toBeVisible();
  await page.getByRole('navigation',{name:'Información del proyecto'}).getByRole('link',{name:'Fuentes',exact:true}).click();
  await expect(page).toHaveURL(/#\/fuentes$/);
  const coverage=page.locator('.documentary-coverage');
  await expect(coverage).toHaveCount(1);
  await expect(coverage).toHaveJSProperty('open',false);
  expect(calls).toEqual([]);
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(coverage.getByText('Última votación incluida',{exact:true}).locator('+ dd time')).toHaveAttribute('datetime',/^20\d\d-\d\d-\d\d$/);
  await expect(coverage.getByText('Qué falta:',{exact:true})).toBeVisible();
  await expect(coverage.locator('details')).toHaveCount(0);
  await expect(coverage).toContainText('Con resultado confirmado');
  await expect(coverage).toContainText('Revisión de la información jurídica del catálogo');
  await expect(coverage).toContainText('Sesiones con información recuperada');
  await expect(coverage).toContainText('Consultas pendientes o con errores por resolver');
  await expect(coverage.getByRole('heading',{name:'Revisión del BOE',exact:true})).toBeVisible();
  await expect(coverage).toContainText('Último día del BOE cuya consulta se completó');
  await expect(coverage).toContainText('no significa que se hayan revisado todas las normas anteriores');
  await expect(coverage).toContainText('No equivalen a votaciones que falten en la web');
  await summary.click();
  await summary.click();
  await expect(coverage.getByRole('heading',{name:'Revisión del BOE',exact:true})).toBeVisible();
  expect(calls).toHaveLength(2);
  await expect(coverage.getByText('Cribado del BOE',{exact:true})).toHaveCount(0);
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:800});
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
});

test('muestra la precisión comprobada sin dar por cerrado el cotejo pendiente', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  await page.getByText('Ver detalles',{exact:true}).click();
  await expect(page.locator('.vote-audit-reading')).toContainText('Se votaron juntas las tres enmiendas de devolución');
  await expect(page.locator('.vote-documentation a[href*="BOCG-15-A-58-2.CODI."]').first()).toBeVisible();

  await page.goto('./#/parlamento/votaciones/congreso-15-20240110-s15-v3');
  await page.getByText('Ver detalles',{exact:true}).click();
  await expect(page.locator('.vote-audit-reading')).toContainText('no se votó por separado');

  await page.goto('./#/parlamento/votaciones/congreso-14-20220203-s149-v2');
  await expect(page.getByRole('region',{name:'Qué pasó y qué cambia'})).toContainText('no que todas se incluyeran en el bloque votado');
  await page.getByText('Ver detalles',{exact:true}).click();
  const status=page.getByRole('region',{name:'Comprobación de la ficha'});
  await expect(status).toContainText('Texto exacto y explicación del acto: Pendiente');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

test('la ampliación documental separa el resultado formal del texto de enmienda pendiente',async({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-14-20230518-s262-v2');
  await expect(page.locator('.vote-hero')).toContainText('Rechazada');
  await page.getByText('Ver detalles',{exact:true}).click();
  const status=page.getByRole('region',{name:'Comprobación de la ficha'});
  await expect(status).toContainText('Texto exacto y explicación del acto: Pendiente');
  await expect(status).toContainText('umbral exacto');
  await expect(page.getByRole('link',{name:'Consultar fuente del resultado formal'})).toHaveAttribute('href',/DSCD-14-PL-271\.PDF#page=16$/);
  await page.goto('./#/parlamento/votaciones/congreso-14-20210318-s85-v2');
  await expect(page.getByRole('heading',{name:'Votación fuera del alcance del Observatorio'})).toBeVisible();
});

test('la selección material es común a listados, enlaces antiguos, favoritos y comparador',async({page})=>{
  const id='congreso-14-20200211-s6-v1';
  await page.addInitScript(id=>localStorage.setItem('observatorio-library-v1',JSON.stringify({favorites:[{id,title:'Comisión de seguimiento del Pacto de Toledo'}],searches:[],topics:[]})),id);
  await page.goto('./#/parlamento?q=Pacto+de+Toledo&year=2020');
  await expect(page.getByRole('status')).toHaveText('0 resultados');
  await page.goto('./#/parlamento/votaciones/'+id);
  await expect(page.getByRole('heading',{name:'Votación fuera del alcance del Observatorio'})).toBeVisible();
  await page.goto('./#/seguimiento');
  await expect(page.getByText('Votación fuera del alcance actual.',{exact:false})).toBeVisible();
  await expect(page.getByRole('link',{name:'Comisión de seguimiento del Pacto de Toledo'})).toHaveCount(0);
  await page.goto('./#/comparador?year=2020&groups=grupo%3Apopular%2Cgrupo%3Asocialista');
  await expect(page.getByRole('table',{name:'Votaciones por grupos seleccionados'})).toBeVisible();
  await expect(page.getByRole('table',{name:'Votaciones por grupos seleccionados'})).not.toContainText('Pacto de Toledo');
  await page.goto('./#/parlamento/votaciones/congreso-15-20260930-s202-v15');
  await expect(page.locator('.vote-detail h1')).toHaveText('Protocolo iberoamericano de derechos de los jóvenes');
  await expect(page.getByRole('region',{name:'Votos por grupo parlamentario'})).toBeVisible();
  await page.goto('./#/parlamento/votaciones/congreso-15-20260916-s198-v19');
  await expect(page.getByRole('heading',{name:'Votación pendiente de revisión de alcance'})).toBeVisible();
});

test('clasifica devolución aprobada como proyecto rechazado y separa la devolución rechazada', async ({page}) => {
  await page.goto('./#/parlamento?outcome=rejected');
  const jornada = page.locator('.vote-card').filter({hasText:'Reducción de la jornada laboral a 37,5 horas'});
  await expect(jornada.locator('.vote-outcome')).toHaveText('Proyecto rechazado');
  await expect(jornada.locator('.card-lead')).toHaveText('El Congreso aprobó la devolución del proyecto.');
  expect(await jornada.evaluate(element => ['.card-title-row', '.card-lead', '.card-facts', '.card-meta']
    .every((selector, index, sections) => index === 0 || Boolean(element.querySelector(sections[index - 1]!)!.compareDocumentPosition(element.querySelector(selector)!) & Node.DOCUMENT_POSITION_FOLLOWING))
  )).toBe(true);
  await expect(jornada.locator('.vote-formal-outcome')).toHaveText('Devolución aprobada');
  await expect(page.locator('.vote-card').filter({hasText:'Violencia vicaria: enmienda de devolución'})).toHaveCount(0);
  await expect(page.getByRole('combobox', {name:'Resultado',exact:true})).toBeVisible();
  await page.getByRole('combobox', {name:'Resultado',exact:true}).selectOption('continues');
  const violencia = page.locator('.vote-card').filter({hasText:'Violencia vicaria: enmienda de devolución'});
  await expect(violencia.locator('.vote-outcome')).toHaveText('Devolución rechazada (tramitación)');
  await expect(violencia.locator('.vote-formal-outcome')).toHaveCount(0);
  await expect(violencia.locator('[data-vote-effect]')).toHaveText('Efecto documentado: El proyecto pudo seguir su tramitación, pero este voto no lo convirtió en ley.');
  await expect(jornada).toHaveCount(0);
  await violencia.getByRole('heading', {level:2}).getByRole('link').click();
  await expect(page.locator('.vote-hero .vote-formal-outcome')).toHaveCount(0);
  await expect(page.locator('.vote-brief')).toContainText('El proyecto pudo seguir su tramitación, pero este voto no lo convirtió en ley.');
  await expect(page.locator('.vote-brief')).not.toContainText('Esta votación no lo convirtió en ley');
  await expect(page.locator('.vote-brief-status')).toContainText('Propuesta caducada');
  await expect(page.locator('.vote-tally-context')).toContainText('Devolver el proyecto al Gobierno, no aprobarlo.');
  await page.getByText('Ver detalles', { exact: true }).click();
  await expect(page.getByRole('link', { name: /Reglamento del Congreso/ })).toHaveAttribute('href', 'https://www.congreso.es/es/cem/tit5');
});


test('la cobertura explica la falta de informes y permite repetir la consulta',async({page})=>{
  let failed=true;
  let congressRequests=0;
  await page.route('**/data/parliamentary-coverage.json',route=>{congressRequests++;return route.continue();});
  await page.route('**/data/boe-review-coverage.json',route=>failed?route.fulfill({status:503}):route.continue());
  await page.goto('./#/fuentes');
  const coverage=page.locator('.documentary-coverage');
  await coverage.locator(':scope > summary').click();
  await expect(coverage.getByRole('button',{name:'Volver a consultar'})).toBeVisible();
  await expect(coverage.getByText('No se pudo cargar el informe del BOE.',{exact:false})).toBeVisible();
  await expect(coverage.getByRole('heading',{name:'Revisión del BOE',exact:true})).toHaveCount(0);
  await expect(coverage.getByRole('heading',{name:'Seguimiento de las fuentes del Congreso',exact:true})).toBeVisible();
  failed=false;
  await coverage.getByRole('button',{name:'Volver a consultar'}).click();
  await expect(coverage.getByRole('heading',{name:'Revisión del BOE',exact:true})).toBeVisible();
  await expect(coverage.getByRole('button',{name:'Volver a consultar'})).toHaveCount(0);
  expect(congressRequests).toBe(1);
});

test('ordena por escaños en el momento de la votación, no por votos emitidos', async ({page}) => {
  const table = page.getByRole('table', { name: 'Recuento por grupo parlamentario' });
  const headers = table.getByRole('rowheader');
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  await expect(headers).toHaveText(['Popular (PP)', 'Socialista (PSOE)', 'VOX', 'Plurinacional (SUMAR)', 'Mixto (GMx)',
    'Junts per Catalunya (JxCat)', 'Republicano (ERC)', 'Euskal Herria Bildu (EH Bildu)', 'Vasco (EAJ-PNV)']);
  await expect(table.getByRole('row', {name: /^Socialista/})).toContainText('119');
  await expect(page.getByText(/Orden de mayor a menor por escaños/)).toBeVisible();
  await page.goto('./#/parlamento/votaciones/congreso-xiv-196-2');
  await expect(headers.first()).toHaveText('Socialista (PSOE)');
  await expect(headers.nth(1)).toHaveText('Popular (PP)');
  await page.goto('./#/parlamento/votaciones/congreso-14-20200204-s5-v3');
  await expect(headers.last()).toHaveText('Grupo sin identificar');
  await expect(page.getByText(/Las filas sin representación documentada aparecen al final/)).toBeVisible();
});


test('distingue votos sin adscripción y ausencias sin registro nominal', async ({page}) => {
  for(const width of [320,390,1280]) {
    await page.setViewportSize({width,height:900});
    await page.goto('./#/parlamento/votaciones/congreso-14-20200204-s5-v6');
    const groups=page.getByRole('region',{name:'Votos por grupo parlamentario'});
    await expect(groups.getByText(/Los dos votos a favor sin grupo corresponden/)).toBeVisible();
    await expect(groups.getByRole('link',{name:'Consultar altas oficiales (BOCG)'})).toHaveAttribute('href',/BOCG-14-D-30/);
    await expect(groups.getByRole('row',{name:/Grupo sin identificar/})).toContainText('2');
    await page.goto('./#/parlamento/votaciones/congreso-14-20200211-s6-v10');
    await expect(groups.getByText(/El listado nominal contiene 347 registros/)).toBeVisible();
    await expect(groups.getByRole('link',{name:'Consultar acta nominal oficial'})).toHaveAttribute('href',/Sesion006\/20200211\/Votacion010/);
    await expect(groups.getByRole('link',{name:'Consultar altas y bajas oficiales (BOCG)'})).toHaveAttribute('href',/BOCG-14-D-40/);
    await expect(groups.getByText(/El listado nominal contiene 347 registros/)).toContainText('tres plazas no cubiertas');
    await expect(page.locator('.vote-result')).toContainText('345 votos contabilizados');
  }
});


test('la anotación de suspensión del acta no se confunde con una abstención', async ({page}) => {
  for(const width of [320,390,1280]) {
    await page.setViewportSize({width,height:900});
    for(const n of [1,2]) {
      await page.goto('./#/parlamento/votaciones/congreso-15-20260127-s156-v'+n);
      const groups=page.getByRole('region',{name:'Votos por grupo parlamentario'});
      await expect(groups.getByText(/El acta nominal incluye a José Luis Ábalos Meco/)).toContainText('No se contabiliza como abstención');
      await expect(groups.getByRole('link',{name:'Consultar anotación del acta oficial'})).toHaveAttribute('href',new RegExp('Sesion156/20260127/Votacion00'+n+'/'));
      await expect(page.locator('.vote-result')).toContainText(n===1?'349 votos contabilizados':'348 votos contabilizados');
    }
  }
});


test('distingue la vacante histórica de una abstención o una ausencia nominal', async ({page}) => {
  const groups=page.getByRole('region',{name:'Votos por grupo parlamentario'});
  for(const width of [320,390,1280]) {
    await page.setViewportSize({width,height:900});
    for(const id of ['congreso-14-20220825-s196-v2','congreso-14-20230518-s262-v2','congreso-14-20230214-s234-v1']) {
      await page.goto('./#/parlamento/votaciones/'+id);
      await expect(groups.getByText(/El acta nominal contiene 349 registros/)).toContainText('No equivale a una abstención');
      await expect(groups.getByRole('link',{name:'Sentencia 18/2024'})).toHaveAttribute('href',/BOE-A-2024-3940/);
    }
    await page.goto('./#/parlamento/votaciones/congreso-14-20200211-s6-v10');
    await expect(groups.getByText(/El listado nominal contiene 347 registros/)).toBeVisible();
    await expect(groups.getByText(/El acta nominal contiene 349 registros/)).toHaveCount(0);
  }
});


test('ordena por adscripción formal sin reasignar votos cuando el acta conserva el grupo anterior', async ({page}) => {
  const groups = page.getByRole('region',{name:'Votos por grupo parlamentario'});
  const headers = groups.getByRole('rowheader');
  for(const width of [320,390,1280]) {
    await page.setViewportSize({width,height:900});
    for(const n of [1,11,12]) {
      await page.goto('./#/parlamento/votaciones/congreso-14-20210318-s85-v'+n);
      await expect(groups.getByText(/El BOCG núm. 250 documenta la baja de Pablo Cambronero/)).toContainText('sin reasignarlos');
      await expect(groups.getByRole('link',{name:'Consultar cambio oficial de grupo (BOCG)'})).toHaveAttribute('href',/BOCG-14-D-250.PDF#page=6/);
      await expect(headers).toHaveText(['Socialista (PSOE)','Popular (PP)','VOX','Confederal de Unidas Podemos (GCUP-EC-GC)','Republicano (ERC)','Plural (GPlu)','Mixto (GMx)','Ciudadanos (Cs)','Vasco (EAJ-PNV)','Euskal Herria Bildu (EH Bildu)']);
      await expect(groups.getByRole('row',{name:/^Ciudadanos/}).locator('td[data-direction="for"] .group-vote-count')).toHaveText('10');
    }
  }
});

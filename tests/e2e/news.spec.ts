import { expect,test } from './fixtures';
import { reviewedCongressFacts } from '../../shared/data/reviewed-congress-facts';

test('solo aparecen votaciones dentro del periodo y se conserva la página al volver', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades');
  const range=page.locator('.news-selected-range time');
  await expect(range.nth(0)).toHaveAttribute('datetime','2026-09-02');
  await expect(range.nth(1)).toHaveAttribute('datetime','2026-10-01');
  await expect(page.getByText('hora de Madrid',{exact:false})).toHaveCount(0);
  await expect(page.locator('header[data-section-hero="news"]')).not.toContainText(/Registro parcial|Última consulta al Congreso/);
  const feed=page.getByRole('region',{name:'Últimas votaciones',exact:true});
  const entries=feed.locator('.news-feed > li');
  await expect(entries).toHaveCount(5);
  await expect(page.locator('.news-other')).toHaveJSProperty('open',false);
  await feed.getByRole('button',{name:'Ver más votaciones',exact:true}).click();
  await expect.poll(()=>entries.count()).toBeGreaterThan(5);
  expect(await entries.count()).toBeLessThanOrEqual(10);
  const dates=await entries.locator('.card-meta time').evaluateAll(times=>times.map(t=>t.getAttribute('datetime')));
  expect(dates).toEqual([...dates].sort().reverse());
  expect(dates.every(date=>date!>='2026-09-02'&&date!<='2026-10-01')).toBe(true);
  await expect(feed.locator('.news-feed > li:not([data-news-id^="vote:"])')).toHaveCount(0);
  await expect(page).toHaveURL(/page=2/);
  await entries.filter({has:page.locator('h2 a')}).first().locator('h2 a').click();
  await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Novedades: noticias y novedades'}).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(range.nth(0)).toHaveAttribute('datetime','2026-09-02');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Últimas votaciones empieza abierto y oculta los botones de fecha al plegar', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({colorScheme:'dark'});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades');
  const group=page.getByRole('group',{name:'Periodo de votación'});
  const panel=page.locator('details.news-feature');
  const toggle=panel.locator(':scope > summary');
  const first=panel.locator('.news-feed > li').first();
  await expect(toggle).toHaveText('Últimas votaciones');
  await expect(toggle).toBeVisible();
  expect(await toggle.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await expect(panel).toHaveJSProperty('open',true);
  await expect(first).toBeVisible();
  await expect(group.getByRole('button')).toHaveCount(3);
  const url=page.url();
  await toggle.click();
  await expect(panel).toHaveJSProperty('open',false);
  await expect(first).toBeHidden();
  await expect(group).toBeHidden();
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(panel).toHaveJSProperty('open',true);
  await expect(first).toBeVisible();
  await expect(group).toBeVisible();
  await expect(page).toHaveURL(url);
  await page.reload();
  await expect(panel).toHaveJSProperty('open',true);
});

test('el rango debajo cambia con la selección, reinicia la página y no mezcla correcciones ni archivo', async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-12-07T21:59:00Z'));
  await page.goto('./#/novedades?page=4');
  const group=page.getByRole('group',{name:'Periodo de votación'});
  const entries=page.getByRole('region',{name:'Últimas votaciones'}).locator('.news-feed > li');
  const range=page.locator('.news-selected-range time');
  await expect(group.getByRole('button')).toHaveText(['Últimos 7 días','Últimos 30 días','Últimos 90 días']);
  await expect(group.locator('time')).toHaveCount(0);
  await expect(range).toHaveCount(2);
  await expect(range.nth(0)).toHaveAttribute('datetime','2026-11-08');
  await expect(range.nth(1)).toHaveAttribute('datetime','2026-12-07');
  await expect(group.getByRole('button',{name:'Últimos 30 días',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByText('No hay votaciones publicadas en este periodo.',{exact:true})).toBeVisible();
  const seven=group.getByRole('button',{name:'Últimos 7 días',exact:true});
  await seven.focus();
  await page.keyboard.press('Enter');
  await expect(seven).toHaveAttribute('aria-pressed','true');
  await expect(range.nth(0)).toHaveAttribute('datetime','2026-12-01');
  await expect(page).toHaveURL(/#\/novedades\?days=7$/);
  await expect(entries).toHaveCount(0);
  await expect(page.getByText('No hay votaciones publicadas en este periodo.',{exact:true})).toBeVisible();
  const ninety=group.getByRole('button',{name:'Últimos 90 días',exact:true});
  await ninety.click();
  await expect(ninety).toBeFocused();
  await expect(ninety).toHaveAttribute('aria-pressed','true');
  await expect(range.nth(0)).toHaveAttribute('datetime','2026-09-09');
  await expect(entries.first()).toBeVisible();
  const dates=await entries.locator('.card-meta time').evaluateAll(times=>times.map(t=>t.getAttribute('datetime')));
  expect(dates).toEqual([...dates].sort().reverse());
  expect(dates.every(date=>date!>='2026-09-09'&&date!<='2026-12-07')).toBe(true);
  await expect(page.locator('.news-feature .news-feed > li:not([data-news-id^="vote:"])')).toHaveCount(0);
  await expect(page.locator('.news-other')).toHaveJSProperty('open',false);
  await expect(page.locator('.news-archive')).toHaveCount(0);
  await page.reload();
  await expect(ninety).toHaveAttribute('aria-pressed','true');
});

test('la cronología conserva la tarjeta breve, su fuente oficial y acceso a la ficha', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades');
  const card=page.locator('.news-feed .vote-card').filter({has:page.getByRole('link',{name:/Violencia vicaria/})}).first();
  await expect(card).toBeVisible();
  await expect(card.locator('.news-kind')).toHaveText('Votaciones recientes');
  await expect(card.locator('.news-card-description')).not.toBeEmpty();
  await expect(card.locator('.news-affected, .news-context-notes')).toHaveCount(0);
  await card.locator('.news-card-sources > summary').click();
  await expect(card.locator('.news-card-sources a').first()).toHaveAttribute('href',/^https:\/\//);
  await card.getByRole('link',{name:/Violencia vicaria/}).click();
  await expect(page.locator('.vote-detail h1')).toContainText(/Violencia vicaria/i);
});

test('el enlace antiguo conserva las fichas del archivo y las fechas reales',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
  await page.goto('./#/novedades?days=7&type=historical');
  const archive=page.locator('.news-archive').first();
  const added=archive.locator('[data-news-id^="historical:"]').first();
  await expect(added.locator('.news-new-entry')).toHaveCount(0);
  const votingDate=await added.locator('.news-related-vote time').getAttribute('datetime');
  const recordedDate=await added.locator('.card-meta time').getAttribute('datetime');
  expect(Boolean(votingDate && recordedDate && votingDate < recordedDate)).toBe(true);
  await added.locator('h2 a').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await page.getByRole('link',{name:'Novedades: noticias y novedades'}).click();
  await expect(added.locator('.news-new-entry')).toHaveCount(0);
  await expect(added.getByText('Ya vista',{exact:true})).toBeVisible();
});

test('enlaces antiguos abren el archivo y la metodología queda plegada', async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=historical');
  await expect(page.getByLabel('Tipo de novedad',{exact:true})).toHaveCount(0);
  await expect(page.locator('.news-archive')).toHaveJSProperty('open',true);
  await expect(page.getByRole('heading',{name:'Últimas votaciones'})).toHaveCount(0);
  await expect(page.locator('.news-other')).toHaveCount(0);
  await page.getByRole('link',{name:'Ver fuentes y cobertura',exact:true}).click();
  await page.getByRole('link',{name:'Metodología',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Cómo leer Novedades',exact:true})).toBeVisible();
});

test('las novedades no incluyen mociones ni trámites retirados del catálogo',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=vote');
  const feed=page.locator('.news-chronology');
  await expect(feed).toBeVisible();
  await expect(feed).toContainText('Violencia vicaria');
  await expect(feed).not.toContainText('Pacto Europeo sobre Migración y Asilo');
  await expect(feed).not.toContainText('Comisión del Estatuto');
});

for (const [width,colorScheme] of [[320,'light'],[360,'dark'],[390,'dark'],[430,'light'],[768,'light'],[1024,'dark'],[1440,'light']] as const) {
  test('tarjetas, acciones y fechas de novedades a '+width+' px en '+colorScheme, async ({page},info) => {
    await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
    await page.goto('./');
    const card=page.locator('.vote-card').first();
    await expect(card).toBeVisible();
    const styles=await card.evaluate(element=>{const s=getComputedStyle(element);return [s.paddingInlineStart,s.borderRadius,s.backgroundColor,getComputedStyle(element.querySelector('h2')!).fontSize];});
    await page.goto('./#/novedades?days=90&type=vote');
    const newsCard=page.locator('.news-feed .vote-card').first();
    await expect(newsCard.locator('h2 a')).toBeVisible();
    expect(await newsCard.evaluate(element=>{const s=getComputedStyle(element);return [s.paddingInlineStart,s.borderRadius,s.backgroundColor,getComputedStyle(element.querySelector('h2')!).fontSize];})).toEqual(styles);
    await expect(newsCard.locator('.news-kind')).toHaveText('Votaciones recientes');
    await expect(newsCard.locator('.card-lead')).toHaveText(/\S/);
    expect(await newsCard.evaluate(element => {
      const blocks = ['.card-title-row', '.card-lead', '.card-facts', '.card-meta'].map(selector => element.querySelector(selector)!);
      return blocks.slice(1).every((block, index) => Boolean(blocks[index]!.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING));
    })).toBe(true);
    await expect(newsCard.locator('.vote-legal-preview')).toBeVisible();
    await expect(newsCard.locator('.news-affected')).toContainText('A quién afecta la propuesta');
    // La primera tarjeta es la reclamación internacional de Ucrania, incorporada en PR 96.
    // El efecto documentado contiene la consecuencia íntegra: no repetirla debajo.
    await expect(newsCard.locator('h2 a')).toHaveAttribute('href',/congreso-15-20260930-s202-v12(?:\?|$)/);
    const documented = reviewedCongressFacts['congreso-15-20260930-s202-v12']!.consequence;
    await expect(newsCard.locator('[data-vote-effect]')).toBeVisible();
    await expect(newsCard.locator('[data-vote-effect]')).toHaveText('Efecto documentado: '+documented);
    await expect(newsCard.locator('.news-consequence')).toHaveCount(0);
    await expect(newsCard.locator('.news-card-description')).toContainText('Qué se proponía');
    await expect(newsCard.locator('h2 a')).toHaveCSS('text-decoration-line','none');
    expect(await newsCard.evaluate(el=>Boolean(el.querySelector('h2')!.compareDocumentPosition(el.querySelector('.card-facts')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    const href=(await newsCard.locator('h2 a').getAttribute('href'))!;
    const initial=page.url();
    const favorite=newsCard.locator('.favorite-button');
    const saved=await favorite.getAttribute('aria-pressed');
    await favorite.click();
    await expect(favorite).toHaveAttribute('aria-pressed',saved==='true'?'false':'true');
    expect(page.url()).toBe(initial);
    await favorite.click();
    const source=newsCard.locator('.news-card-sources');
    if(await source.count()){
      await source.locator('summary').click();
      await expect(source).toHaveJSProperty('open',true);
      expect(page.url()).toBe(initial);
      await expect(source.locator('a').first()).toHaveAttribute('href',/^https:\/\//);
      await source.locator('summary').click();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await expect(page.getByRole('button',{name:'Marcar todas como consultadas',exact:true})).toHaveCount(0);
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:info.outputPath('novedades-'+width+'-'+colorScheme+'.png')});
    await newsCard.locator('.news-card-description').click();
    await expect(page.locator('.vote-detail h1')).toBeVisible();
    expect(new URL(page.url()).hash).toBe(href);
    await page.goto('./#/novedades?days=90&type=legal');
    const linkedEvents=page.locator('.news-feed .vote-card').filter({hasText:'Votación relacionada:'});
    if(await linkedEvents.count()){
      const event=linkedEvents.first();
      await expect(event.locator('.card-meta time')).toHaveCount(1);
      await expect(event.locator('.news-related-vote time')).toHaveCount(1);
      await expect(event.locator('.congress-tally-panel')).toHaveCount(0);
      await expect(event.locator('.vote-decision')).toHaveCount(0);
      await expect(event.locator('.news-card-description')).toContainText('Qué ha ocurrido');
      await expect(event.locator('.news-affected')).toBeVisible();
      await expect(event.locator('.news-context-notes')).toBeVisible();
    }
  });
}

for (const [width,scheme] of [[320,'light'],[360,'dark'],[390,'dark'],[430,'light'],[768,'dark'],[1024,'light'],[1440,'dark']] as const) {
  test('tres periodos en una fila con un solo rango a '+width+' px en '+scheme, async ({page},info) => {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme:scheme,reducedMotion:'reduce'});
    await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
    await page.goto('./#/novedades?days=90');
    const group=page.getByRole('group',{name:'Periodo de votación'});
    const range=page.locator('.news-selected-range');
    await expect(range.locator('time').nth(0)).toHaveAttribute('datetime','2026-07-04');
    await expect(range.locator('time').nth(1)).toHaveAttribute('datetime','2026-10-01');
    await expect(page.locator('.news-filter-panel, .news-controls input, .news-controls select')).toHaveCount(0);
    await expect(group.getByRole('button')).toHaveText(['Últimos 7 días','Últimos 30 días','Últimos 90 días']);
    await expect(group.locator('time')).toHaveCount(0);
    const layout=await group.evaluate(el=>{
      const buttons=[...el.querySelectorAll('button')];
      const bounds = buttons.map(button=>button.getBoundingClientRect());
      const textFits = buttons.every((button,i)=>{
        const range=document.createRange(); range.selectNodeContents(button);
        return [...range.getClientRects()].every(r=>r.left>=bounds[i]!.left-1&&r.right<=bounds[i]!.right+1&&r.bottom<=bounds[i]!.bottom+1);
      });
      return {textFits, sameRow:bounds.every(b=>b.height>=44&&Math.round(b.top)===Math.round(bounds[0]!.top)),
        equalWidth:bounds.every(b=>Math.abs(b.width-bounds[0]!.width)<1),
        emphasized:getComputedStyle(buttons[2]!).backgroundColor!==getComputedStyle(buttons[0]!).backgroundColor,
        rangeBelow:el.nextElementSibling!.getBoundingClientRect().top>=el.getBoundingClientRect().bottom};
    });
    expect(layout).toEqual({textFits:true,sameRow:true,equalWidth:true,emphasized:true,rangeBelow:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator('.news-page')).not.toHaveAttribute('data-news-state','loading');
    await page.screenshot({path:info.outputPath('novedades-'+width+'-'+scheme+'.png')});
  });
}

test('Otros cambios está cerrado, usa el mismo periodo y conserva el regreso a la ficha', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.clock.setFixedTime(new Date('2026-12-22T12:00:00Z'));
  await page.goto('./#/novedades');
  const panel=page.locator('.news-other');
  const title=panel.locator(':scope > summary');
  await expect(title).toHaveText('Otros cambios');
  await expect(panel).toHaveJSProperty('open',false);
  await expect(page.locator('.news-source-status')).toHaveCount(0);
  const jump=page.getByRole('button',{name:/^Otros cambios/});
  await jump.click();
  await expect(title).toBeFocused();
  await expect(panel).toHaveJSProperty('open',true);
  const archive=panel.getByRole('region',{name:'Incorporaciones históricas'});
  const rows=archive.locator('.news-other-list > li[data-news-id^="historical:"]');
  await expect(rows).toHaveCount(3);
  const card=rows.first();
  await expect(card).toBeVisible();
  const incorporated=await card.locator('time').first().getAttribute('datetime');
  const original=await card.locator('time').last().getAttribute('datetime');
  expect(Boolean(original&&incorporated&&original<incorporated)).toBe(true);
  await expect(panel.locator('.news-other-list > li[data-news-id^="vote:"]')).toHaveCount(0);
  await expect(panel.locator('.news-other-list > li[data-news-id^="correction:review:"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Últimos 7 días',exact:true}).click();
  await expect(panel.getByText('No hay otros cambios destacados publicados en este periodo.')).toBeVisible();
  await expect(panel.locator('.news-other-list > li')).toHaveCount(0);
  await expect(jump).toHaveCount(0);
  await page.getByRole('button',{name:'Últimos 30 días',exact:true}).click();
  await expect(card).toBeVisible();
  const all=archive.getByRole('button',{name:/Ver las (\d+) incorporaciones/});
  const count=Number((await all.innerText()).match(/\d+/)?.[0]);
  expect(count).toBeGreaterThan(3);
  await all.click();
  await expect(rows).toHaveCount(count);
  await expect(archive.getByRole('status')).toBeFocused();
  const last=rows.last();
  const id=await last.getAttribute('data-news-id');
  await last.locator('.news-other-entry').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await page.getByRole('link',{name:'Novedades: noticias y novedades'}).click();
  await expect(panel).toHaveJSProperty('open',true);
  await expect(panel.locator(`[data-news-id="${id}"]`).getByText('Ya vista',{exact:true})).toBeVisible();
});

test('los botones y el intervalo entre dos años caben con texto al 200 %', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.clock.setFixedTime(new Date('2027-01-03T12:00:00Z'));
  await page.goto('./#/novedades');
  await page.evaluate(()=>{ document.documentElement.style.fontSize='200%'; });
  const seven=page.getByRole('button',{name:'Últimos 7 días',exact:true});
  await seven.click();
  const dates=page.locator('.news-selected-range time');
  await expect(dates).toHaveCount(2);
  await expect(dates.first()).toHaveAttribute('datetime','2026-12-28');
  await expect(dates.last()).toHaveAttribute('datetime','2027-01-03');
  const buttons=page.locator('.news-period-button');
  expect(await buttons.evaluateAll(values=>values.every(el=>{
    const button=el.getBoundingClientRect();
    const text=document.createRange();text.selectNodeContents(el);
    return [...text.getClientRects()].every(r=>r.left>=button.left-1&&r.right<=button.right+1&&r.bottom<=button.bottom+1);
  }))).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('los enlaces filtrados antiguos y los enlaces compartidos siguen funcionando',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=vote&q=violencia+vicaria');
  await expect(page.locator('.news-chronology')).toContainText('Violencia vicaria');
  await page.goto('./#/novedades?days=90&type=vote&q=xyzsinresultados123');
  await expect(page.getByText('No hay votaciones publicadas con estos criterios.',{exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Ver todas las novedades',exact:true}).click();
  await expect(page).toHaveURL(/#\/novedades\?days=90$/);
  await page.goto('./#/novedades?days=90&type=vote');
  const first=page.locator('.news-feed > li').first();
  await expect(first).toBeVisible();
  const id=await first.getAttribute('data-news-id');
  const date=await first.locator('.card-meta time').getAttribute('datetime');
  await page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value:string)=>{document.documentElement.dataset.newsCopied=value;}}});});
  await first.getByRole('button',{name:/Compartir novedad/}).click();
  await expect(first.getByRole('status')).toHaveText('Enlace copiado.');
  const link=await page.evaluate(()=>document.documentElement.dataset.newsCopied!);
  expect(new URLSearchParams(new URL(link).hash.split('?')[1]).get('event')).toBe(id);
  expect(new URLSearchParams(new URL(link).hash.split('?')[1]).get('on')).toBe(date);
  await page.goto(link);
  await expect(page.locator('.news-shared-banner')).toBeVisible();
  await expect(page.locator('.news-feed > li')).toHaveCount(1);
  await expect(page.locator('.news-feed > li')).toHaveAttribute('data-news-id',id!);
});

test('mantiene consulta y posición de la ficha al regresar',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=vote&page=2');
  await expect(page.locator('.news-page')).not.toHaveAttribute('data-news-state','loading',{timeout:30000});
  const entry=page.locator('.news-feed > li').last();
  await expect(entry).toBeVisible();
  const id=await entry.getAttribute('data-news-id');
  await entry.locator('h2 a').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  const top=await entry.evaluate(el=>el.getBoundingClientRect().top);
  await entry.locator('h2 a').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await page.getByRole('link',{name:'Novedades: noticias y novedades'}).click();
  await expect(page).toHaveURL(/page=2/);
  const returned=page.locator('.news-feed > li').filter({has:page.locator('h2 a')}).last();
  await expect(returned).toHaveAttribute('data-news-id',id!);
  await expect.poll(()=>returned.evaluate((el,expectedTop)=>Math.abs(el.getBoundingClientRect().top-expectedTop),top)).toBeLessThan(30);
});

test('trazabilidad y estado de fuentes se muestran bajo demanda sin alterar los resultados',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=vote');
  const first=page.locator('.news-feed > li').first();
  await expect(first).toBeVisible();
  const trace=first.locator('.news-trace');
  await expect(trace).toHaveJSProperty('open',false);
  const initial=page.url();
  await trace.locator('summary').click();
  await expect(trace).toContainText('Fecha del acontecimiento');
  await expect(trace).toContainText('Esta novedad');
  expect(page.url()).toBe(initial);
  await expect(page.locator('.news-source-status')).toHaveCount(0);
  await page.getByRole('link',{name:'Ver fuentes y cobertura',exact:true}).click();
  const status=page.locator('.news-source-status');
  await expect(status).toHaveJSProperty('open',false);
  await status.locator('summary').click();
  await expect(status).toContainText('05:41');
  await expect(status).not.toContainText(/Último intento de cribado|Revisión jurídica|La cobertura desde 2020 sigue siendo parcial/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});


test('Otros cambios mantiene las fechas legibles en móvil oscuro con texto grande', async ({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({colorScheme:'dark'});
  await page.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
  await page.goto('./#/novedades');
  await page.evaluate(()=>{ document.documentElement.style.fontSize='200%'; });
  await page.getByRole('button',{name:/^Otros cambios/}).click();
  const panel=page.locator('.news-other');
  await expect(panel.getByRole('region',{name:'Incorporaciones históricas'}).locator('.news-other-entry').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await panel.locator('.news-other-entry').evaluateAll(rows=>rows.every(row=>{
    const box=row.getBoundingClientRect();
    const text=document.createRange();text.selectNodeContents(row.querySelector('.news-other-copy')!);
    return [...text.getClientRects()].every(r=>r.left>=box.left-1&&r.right<=box.right+1&&r.bottom<=box.bottom+1);
  }))).toBe(true);
});

test('Otros cambios alinea las líneas dentro del panel y separa las fechas en móvil', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
  await page.goto('./#/novedades');
  await page.getByRole('button',{name:/^Otros cambios/}).click();
  const panel=page.locator('.news-other');
  const group=panel.getByRole('region',{name:'Incorporaciones históricas'});
  const first=group.locator('.news-other-list > li').first();
  await expect(first.locator('time')).toHaveCount(2);
  expect(await panel.evaluate(el=>{
    const rect=(sel:string)=>el.querySelector(sel)!.getBoundingClientRect();
    const card=rect('.news-other-body'),heading=rect('h3'),rule=rect('section li'),description=rect('section .news-meta');
    const [added,voted]=[...el.querySelectorAll('li:first-child time')].map(e=>e.getBoundingClientRect());
    const all=rect('.news-other-more button'), history=rect('.news-other-history');
    return [heading.left-card.left>=12,heading.left===rule.left,rule.left===description.left,
      heading.top-card.top>=12, Boolean(added && voted && voted.top>=added.bottom),history.top-all.bottom>=10];
  })).toEqual([true,true,true,true,true,true]);
  await page.getByRole('button',{name:'Últimos 7 días',exact:true}).click();
  await expect(panel).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

test('Una votación reciente alinea su tarjeta y sus acciones, sin ampliar la página', async ({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({colorScheme:'dark'});
  await page.clock.setFixedTime(new Date('2026-12-07T21:59:00Z'));
  await page.goto('./#/novedades');
  await page.evaluate(()=>{ document.documentElement.style.fontSize='200%'; });
  await page.getByRole('button',{name:'Últimos 90 días',exact:true}).click();
  const jump=page.getByRole('button',{name:/^Otros cambios/});
  await expect(jump).toBeVisible();
  expect(await jump.evaluate(el=>{
    const button=el.getBoundingClientRect();
    const periods=document.querySelector('.news-periods')!.getBoundingClientRect();
    return Math.abs(button.left-periods.left)<1 && Math.abs(button.right-periods.right)<1 && button.height>=44;
  })).toBe(true);
  const recent=page.locator('.news-vote-entry').first();
  const actions=recent.locator('.news-vote-actions');
  await expect(actions).toBeVisible();
  expect(await recent.evaluate(el=>{
    const inset=(s:string)=>Math.round(el.querySelector(s)!.getBoundingClientRect().left);
    return inset('article .card-title-row')===inset('.news-trace') && inset('.news-trace')===inset('.news-share');
  })).toBe(true);
  await actions.locator('.news-trace summary').click();
  await expect(actions.locator('.news-trace')).toHaveJSProperty('open',true);
  await expect(recent.locator('.vote-card h2 a')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await jump.click();
  await expect(page.locator('.news-other > summary')).toBeFocused();
  await expect(page.locator('.news-other')).toHaveJSProperty('open',true);
  await expect(page.getByRole('button',{name:'Últimos 90 días',exact:true})).toHaveAttribute('aria-pressed','true');
});

test('Los dos desplegables de Novedades solo muestran el borde de su encabezado', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/novedades');
  for(const name of ['news-feature','news-other']){
    const panel=page.locator('details.'+name);
    const summary=panel.locator(':scope > summary');
    await expect(summary).toBeVisible();
    await expect(panel).toHaveCSS('border-top-width','0px');
    await expect(summary).toHaveCSS('border-top-width','1px');
    await expect(summary).toBeVisible();
  }
});

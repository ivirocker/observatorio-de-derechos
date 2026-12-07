import { expect,test } from './fixtures';

test('prioriza votaciones por fecha, muestra cinco y conserva el periodo al volver', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades');
  const periods=page.getByRole('group',{name:'Periodo de novedades'});
  await expect(periods.getByRole('button',{name:'30 días',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('heading',{name:'Últimas votaciones',exact:true})).toBeVisible();
  const votes=page.getByRole('region',{name:'Últimas votaciones',exact:true});
  const entries=votes.locator('.news-feed > li');
  await expect(entries).toHaveCount(5);
  const dates=await entries.locator('.card-meta time').evaluateAll(times=>times.map(t=>t.getAttribute('datetime')));
  expect(dates).toEqual([...dates].sort().reverse());
  expect(dates.every(date=>date!>='2026-09-02'&&date!<='2026-10-01')).toBe(true);
  await expect(votes.locator('.news-kind').filter({hasNotText:'Votaciones recientes'})).toHaveCount(0);
  const legal=page.getByRole('region',{name:'Cambios legales recientes'});
  expect(await votes.evaluate((section, legalId)=>Boolean(section.compareDocumentPosition(document.getElementById(legalId)!) & Node.DOCUMENT_POSITION_FOLLOWING),'news-legal')).toBe(true);
  await expect(legal).toBeVisible();
  for (const selector of ['.news-filter-panel','.news-archive','.news-monitoring']) {
    for (const details of await page.locator(selector).all()) await expect(details).toHaveJSProperty('open',false);
  }
  await expect(votes.getByRole('button',{name:'Ver más votaciones recientes'})).toBeVisible();
  await votes.getByRole('button',{name:'Ver más votaciones recientes'}).click();
  await expect.poll(()=>entries.count()).toBeGreaterThan(5);
  expect(await entries.count()).toBeLessThanOrEqual(10);
  await expect(page).toHaveURL(/page=2/);
  await periods.getByRole('button',{name:'90 días',exact:true}).click();
  await expect(periods.getByRole('button',{name:'90 días',exact:true})).toHaveAttribute('aria-pressed','true');
  await entries.first().locator('h2 a').click();
  await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Novedades: noticias y novedades'}).click();
  await expect(periods.getByRole('button',{name:'90 días',exact:true})).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('en una ventana sin actos se muestran votaciones anteriores, con sus fechas reales',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
  await page.goto('./#/novedades?days=7');
  const votes=page.getByRole('region',{name:'Últimas votaciones',exact:true});
  await expect(votes).toContainText('Mostramos las últimas disponibles.');
  const dates=await votes.locator('.card-meta time').evaluateAll(times=>times.map(t=>t.getAttribute('datetime')));
  await expect(votes.locator('.news-kind').filter({hasText:'Votación anterior al periodo'})).toHaveCount(5);
  expect(dates).toHaveLength(5);
  expect(dates).toEqual([...dates].sort().reverse());
  expect(dates.every(date=>date!<'2026-11-29')).toBe(true);
  const archive=page.locator('.news-archive').first();
  await archive.locator(':scope > summary').click();
  const added=archive.locator('[data-news-id^="historical:"]').first();
  await expect(added.getByText('Nueva ficha',{exact:true})).toBeVisible();
  const votingDate=await added.locator('.news-related-vote time').getAttribute('datetime');
  const recordedDate=await added.locator('.card-meta time').getAttribute('datetime');
  expect(Boolean(votingDate && recordedDate && votingDate < recordedDate)).toBe(true);
  await added.locator('h2 a').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await page.getByRole('link',{name:'Novedades: noticias y novedades'}).click();
  await expect(added.getByText('Nueva ficha',{exact:true})).toBeVisible();

});

test('enlaces antiguos abren el archivo y la metodología queda plegada', async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=historical');
  await expect(page.getByLabel('Tipo de novedad',{exact:true})).toHaveValue('historical');
  await expect(page.locator('.news-archive')).toHaveJSProperty('open',true);
  await expect(page.getByRole('heading',{name:'Últimas votaciones'})).toHaveCount(0);
  const notes=page.locator('.news-data-notes');
  await expect(notes).toHaveJSProperty('open',false);
  await page.getByText('Actividad, cobertura y calidad de los datos',{exact:true}).click();
  await notes.locator('summary').click();
  await expect(notes).toHaveJSProperty('open',true);
  await expect(notes).toContainText('no noticias de prensa');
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

test('las novedades conservan la tarjeta, las acciones y las fechas sin confundir los hitos', async ({page},info) => {
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  for (const [width,colorScheme] of [[320,'light'],[360,'dark'],[390,'dark'],[430,'light'],[768,'light'],[1024,'dark'],[1440,'light']] as const) {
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
    await expect(newsCard.locator('.news-consequence')).toContainText('Qué supuso la votación');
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
    const minTarget=await page.locator('.news-periods button,.news-selects select').evaluateAll(elements=>Math.min(...elements.map(e=>e.getBoundingClientRect().height)));
    expect(minTarget).toBeGreaterThanOrEqual(44);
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
  }
});

// Check content geometry, not only overall page width: a button can clip a label
// while the document itself still has no horizontal scrollbar.
for (const [width,scheme] of [[320,'light'],[360,'dark'],[390,'dark'],[430,'light'],[768,'dark'],[1024,'light'],[1440,'dark']] as const) {
  test('filtros de novedades legibles a '+width+' px en '+scheme, async ({page},info) => {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme:scheme,reducedMotion:'reduce'});
    await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
    await page.goto('./#/novedades?days=90');
    const groups = page.locator('.news-periods');
    await expect(groups).toHaveCount(1);
    await page.locator('.news-filter-panel > summary').click();
    await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('.news-page')).not.toHaveAttribute('data-news-state','loading',{timeout:30000});
    for (const section of ['vote','historical']) {
      await page.getByLabel('Tipo de novedad',{exact:true}).selectOption(section);
      await expect(page.getByLabel('Tipo de novedad',{exact:true})).toHaveValue(section);
      const failures=await groups.evaluateAll(elements=>{
        const issues:string[]=[];
        for(const group of elements){
          const bounds=group.getBoundingClientRect();
          const buttons=Array.from(group.querySelectorAll('button'));
          const selected=buttons.filter(button=>button.getAttribute('aria-pressed')==='true');
          if(selected.length!==1) issues.push('selección no exclusiva');
          const inactive=buttons.find(button=>button.getAttribute('aria-pressed')==='false');
          if(selected[0]&&inactive&&getComputedStyle(selected[0]).backgroundColor===getComputedStyle(inactive).backgroundColor) issues.push('selección sin contraste de fondo');
          for(const button of buttons){
            const rect=button.getBoundingClientRect();
            const style=getComputedStyle(button);
            if(rect.width<43.5||rect.height<43.5)issues.push('objetivo táctil pequeño: '+button.innerText);
            if(rect.left<bounds.left-1||rect.right>bounds.right+1)issues.push('botón fuera del grupo: '+button.innerText);
            const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
            for(let node=walker.nextNode();node;node=walker.nextNode()){
              if(!node.textContent?.trim())continue;
              const range=document.createRange();range.selectNodeContents(node);
              for(const textRect of Array.from(range.getClientRects())){
                if(textRect.left<rect.left+parseFloat(style.paddingLeft)-1||textRect.right>rect.right-parseFloat(style.paddingRight)+1||textRect.top<rect.top-1||textRect.bottom>rect.bottom+1)issues.push('texto fuera del espacio interior: '+button.innerText);
              }
            }
          }
        }
        return issues;
      });
      expect(failures).toEqual([]);
      const selects=await page.locator('.news-selects select,.news-search input').evaluateAll(elements=>elements.map(el=>{const r=el.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=window.innerWidth;}));
      expect(selects).toEqual([true,true,true]);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      await page.screenshot({path:info.outputPath('filtros-'+width+'-'+scheme+'-'+section+'.png')});
    }
  });
}

test('búsqueda, filtros temáticos, favoritos de tema y URL compartida',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=vote');
  const search=page.getByRole('searchbox',{name:'Buscar novedades'});
  await search.fill('violencia vicaria');
  await expect(page.locator('.news-chronology')).toContainText('Violencia vicaria');
  await expect(page).toHaveURL(/q=violencia\+vicaria/);
  await search.fill('xyzsinresultados123');
  await expect(page.getByText('No hay novedades con estos filtros',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Restablecer filtros'}).click();
  await expect(search).toHaveValue('');
  await page.getByRole('button',{name:'90 días',exact:true}).click();
  await page.getByLabel('Tema',{exact:true}).selectOption('laboral');
  await page.getByRole('button',{name:'Seguir este tema',exact:true}).click();
  await expect(page.getByRole('button',{name:'Dejar de seguir tema'})).toHaveAttribute('aria-pressed','true');
  await page.getByLabel(/Solo mis temas/).check();
  await expect(page).toHaveURL(/followed=1/);
  await page.getByRole('link',{name:'Gestionar mis temas'}).click();
  await expect(page.getByRole('heading',{name:'Temas que sigo (1)'})).toBeVisible();
  await page.getByRole('link',{name:'Ver novedades de mis temas'}).click();
  await expect(page.getByLabel(/Solo mis temas/)).toBeChecked();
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
  const status=page.locator('.news-source-status');
  await expect(status).toHaveJSProperty('open',false);
  await page.getByText('Actividad, cobertura y calidad de los datos',{exact:true}).click();
  await status.locator('summary').click();
  await expect(status).toContainText('Último intento de cribado');
  await expect(status).toContainText('05:41');
  await expect(status).toContainText('La cobertura desde 2020 sigue siendo parcial');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

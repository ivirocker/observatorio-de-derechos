import { expect,test } from './fixtures';
test('novedades distingue categorías, conserva filtros y enlaza las fichas',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
  await page.goto('./');
  const link=page.getByRole('link',{name:'Novedades: noticias y novedades'});
  await expect(link.locator('.news-entry-count')).toHaveText(/^\d[\d.]*\*?$/);
  const count=(await link.locator('.news-entry-count').textContent())!.replace('*','');
  await link.click();
  await expect(page.getByRole('heading',{name:'Noticias y novedades',exact:true})).toBeVisible();
  await expect(page.getByLabel('Periodo de novedades')).toHaveValue('7');
  const summary=page.getByRole('region',{name:'Resumen semanal'});
  await expect(summary).toBeVisible();
  await expect(summary.locator('.news-weekly-total')).toContainText(count+' novedad');
  await expect(summary.locator('.news-weekly-counts > div')).toHaveCount(4);
  await page.getByLabel('Periodo de novedades').selectOption('90');
  await expect(summary.locator('.news-weekly-total')).toContainText(count+' novedad');
  await page.getByRole('button',{name:/Votaciones celebradas/}).click();
  const entries=page.locator('.news-feed > li');
  await expect(entries.first()).toBeVisible();
  await expect(entries.first().locator('.news-kind')).toHaveText('Votaciones celebradas');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await entries.first().getByRole('heading').getByRole('link').click();
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Novedades: noticias y novedades' }).click();
  await expect(page.getByLabel('Periodo de novedades')).toHaveValue('90');
  await expect(page.getByRole('button',{name:/Votaciones celebradas/})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:/Incorporaciones históricas/}).click();
  await expect(page.getByRole('button',{name:/Incorporaciones históricas/})).toHaveAttribute('aria-pressed','true');
});

test('el resumen semanal conserva los filtros vigentes al regresar de una ficha',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=historical');
  const summary=page.getByRole('region',{name:'Resumen semanal'});
  const link=summary.locator('.news-weekly-latest a').first();
  await expect(link).toBeVisible();
  await link.click();
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Novedades: noticias y novedades' }).click();
  await expect(page.getByLabel('Periodo de novedades')).toHaveValue('90');
  await expect(page.getByRole('button',{name:/Incorporaciones históricas/})).toHaveAttribute('aria-pressed','true');
});

test('las novedades no incluyen mociones ni trámites retirados del catálogo',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades?days=90&type=vote');
  const feed=page.locator('.news-feed');
  await expect(feed).toBeVisible();
  await expect(feed).toContainText('Violencia vicaria');
  await expect(feed).not.toContainText('Pacto Europeo sobre Migración y Asilo');
  await expect(feed).not.toContainText('Comisión del Estatuto');
});


test('las novedades reutilizan las tarjetas de votaciones y sus acciones sin confundir fechas', async ({page}) => {
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  for (const [width, colorScheme] of [[320,'light'],[390,'dark'],[1440,'light']] as const) {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
    await page.goto('./');
    const card = page.locator('.vote-card').first();
    await expect(card).toBeVisible();
    const styles = await card.evaluate(element => {
      const s = getComputedStyle(element);
      return [s.paddingInlineStart,s.borderRadius,s.backgroundColor,getComputedStyle(element.querySelector('h2')!).fontSize];
    });
    await page.goto('./#/novedades?days=90&type=vote');
    const newsCard = page.locator('.news-feed .vote-card').first();
    await expect(newsCard.locator('h2 a')).toBeVisible();
    expect(await newsCard.evaluate(element => {
      const s = getComputedStyle(element);
      return [s.paddingInlineStart,s.borderRadius,s.backgroundColor,getComputedStyle(element.querySelector('h2')!).fontSize];
    })).toEqual(styles);
    await expect(newsCard.locator('.news-kind')).toHaveText('Votaciones celebradas');
    await expect(newsCard.locator('.vote-legal-preview')).toBeVisible();
    await expect(newsCard.locator('h2 a')).toHaveCSS('text-decoration-line','none');
    const href = (await newsCard.locator('h2 a').getAttribute('href'))!;
    const initial = page.url();
    const favorite = newsCard.locator('.favorite-button');
    const saved = await favorite.getAttribute('aria-pressed');
    await favorite.click();
    await expect(favorite).toHaveAttribute('aria-pressed',saved==='true'?'false':'true');
    expect(page.url()).toBe(initial);
    await favorite.click();
    const source = newsCard.locator('.news-card-sources');
    if (await source.count()) {
      await source.locator('summary').click();
      await expect(source).toHaveJSProperty('open',true);
      expect(page.url()).toBe(initial);
      await expect(source.locator('a').first()).toHaveAttribute('href',/^https:\/\//);
      await source.locator('summary').click();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    await newsCard.locator('.news-card-description').click();
    await expect(page.locator('.vote-detail h1')).toBeVisible();
    expect(new URL(page.url()).hash).toBe(href);
    await page.goto('./#/novedades?days=90');
    const linkedEvents = page.locator('.news-feed .vote-card').filter({hasText:'Votación vinculada:'});
    if (await linkedEvents.count()) {
      const event = linkedEvents.first();
      await expect(event.locator('.card-meta time')).toHaveCount(1);
      await expect(event.locator('.vote-card-subject time')).toHaveCount(1);
      await expect(event).toContainText('Recuento de la votación vinculada');
    }
  }
});

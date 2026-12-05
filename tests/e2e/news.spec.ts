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

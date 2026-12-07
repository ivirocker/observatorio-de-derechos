import type { Page } from '@playwright/test';
import { expect,test } from './fixtures';
import { unreadNewsKey } from '../../src/data/unread-news';

const badge = (page: Page) => page.locator('.primary-nav-news .news-entry-count');
const nav = (page: Page) => page.getByRole('link', {name:'Novedades: noticias y novedades', exact:true});
const loadBaseline = (page: Page) => expect.poll(() => page.evaluate(key => {
  const local = JSON.parse(localStorage.getItem(key) ?? 'null') as { initialized?: boolean; consulted?: string[] } | null;
  return local?.initialized && (local.consulted?.length ?? 0) > 0;
}, unreadNewsKey)).toBe(true);
async function seedPastCatalog(page: Page) {
  // Simulate a previous device baseline before these public identities were present.
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({initialized:true,consulted:[]})), unreadNewsKey);
  await page.reload();
  await expect(badge(page)).toHaveText(/^\d+$/);
}

test('la primera visita no cuenta fichas; abrimos una, conservamos el filtro y marcamos todas', async ({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
  await page.goto('./');
  await loadBaseline(page);
  await expect(badge(page)).toHaveCount(0);
  await nav(page).click();
  await expect(page.getByRole('status').filter({ hasText:'No tienes fichas nuevas sin consultar.' })).toBeVisible();
  expect(await page.locator('.news-new-entry').count()).toBe(0);
  await expect(page.getByRole('button',{name:'Marcar todas como consultadas'})).toHaveCount(0);
  await seedPastCatalog(page);
  const number=Number(await badge(page).textContent());
  expect(number).toBeGreaterThan(1);
  await page.getByRole('link',{name:'Votaciones',exact:true}).click();
  await nav(page).click();
  await expect(badge(page)).toHaveText(String(number));
  await page.goto('./#/novedades?sinConsultar=1');
  await expect(page).toHaveURL(/sinConsultar=1/);
  const first = page.locator('.news-feed li').filter({has:page.getByText('Nueva',{exact:true})}).first();
  await expect(first).toBeVisible();
  await expect(page.locator('[data-news-id^="correction:"]')).toHaveCount(0);
  const firstHref = await first.locator('h2 a').getAttribute('href');
  await first.locator('h2 a').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await expect(badge(page)).toHaveText(String(number-1));
  await nav(page).click();
  await expect(page.locator('.news-date-range')).toContainText('sin límite de fechas');
  await expect(page.locator('.news-feed h2 a').filter({hasText: /./}).first()).toBeVisible();
  expect(await page.locator('.news-feed h2 a').evaluateAll(elements=>elements.map(e=>e.getAttribute('href')))).not.toContain(firstHref);
  await page.reload();
  await expect(badge(page)).toHaveText(String(number-1));
  const markAll=page.getByRole('button',{name:'Marcar todas como consultadas'});
  await expect(markAll).toBeVisible();
  expect(await markAll.evaluate(b=>b.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await markAll.focus();
  await page.keyboard.press('Enter');
  await expect(markAll).toHaveCount(0);
  await expect(page.locator('.news-date-range')).toBeFocused();
  await expect(badge(page)).toHaveCount(0);
  await expect(page.getByText('Estás al día',{exact:true})).toBeVisible();
  await page.reload();
  await expect(page.getByText('Estás al día',{exact:true})).toBeVisible();
  await expect(badge(page)).toHaveCount(0);
});

test('solo una ficha realmente abierta muestra Ya vista, también tras recargar', async ({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.clock.setFixedTime(new Date('2026-10-01T12:00:00Z'));
  await page.goto('./#/novedades');
  await loadBaseline(page);
  const items = page.locator('.news-feed > li').filter({has:page.locator('h2 a')});
  await expect(items.first()).toBeVisible();
  await expect(page.getByText('Ya vista',{exact:true})).toHaveCount(0);
  const id = await items.first().getAttribute('data-news-id');
  await items.first().locator('h2 a').click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await nav(page).click();
  await page.reload();
  const visited = page.locator(`[data-news-id="${id}"]`);
  await expect(visited.getByText('Ya vista',{exact:true})).toBeVisible();
  await expect(visited.getByText('Nueva',{exact:true})).toHaveCount(0);
  await expect(page.locator('.news-feed > li').filter({hasNot:page.getByText('Ya vista',{exact:true})}).first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for (const [width, colorScheme] of [[320,'dark'],[390,'light'],[1024,'dark']] as const) {
  test('el contador no se solapa al 200 % · '+width+' px · '+colorScheme, async ({page})=>{
    await page.setViewportSize({width,height:820});
    await page.emulateMedia({colorScheme});
    await page.goto('./#/novedades');
    await loadBaseline(page);
    await seedPastCatalog(page);
    await page.evaluate(()=>{ document.documentElement.style.fontSize='200%'; });
    await expect(page.locator('html')).toHaveAttribute('data-theme',colorScheme);
    await expect(nav(page)).toHaveAccessibleDescription(/fichas nuevas sin consultar/);
    const boxes = await nav(page).evaluate(el=>{
      const indicator=el.querySelector('.primary-nav-news')!.getBoundingClientRect();
      const bounds=el.getBoundingClientRect();
      const conflict=['svg','.primary-nav-label'].some(selector=>{
        const item=el.querySelector(selector)!.getBoundingClientRect();
        return Math.min(item.right,indicator.right)>Math.max(item.left,indicator.left)+1 &&
          Math.min(item.bottom,indicator.bottom)>Math.max(item.top,indicator.top)+1;
      });
      return {conflict, fits:indicator.left>=bounds.left && indicator.right<=bounds.right &&
        indicator.top>=bounds.top && indicator.bottom<=bounds.bottom, overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth+1};
    });
    expect(boxes).toEqual({conflict:false,fits:true,overflow:false});
  });
}

test('reconexión: señala la copia parcial y conserva lo consultado sin red', async ({page,context,browserName})=>{
  await page.goto('./#/novedades?sinConsultar=1');
  await loadBaseline(page);
  await seedPastCatalog(page);
  const number=Number(await badge(page).textContent());
  // Chromium additionally verifies a cold navigation using the real offline PWA shell.
  if(browserName==='chromium') await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await expect(badge(page)).toHaveText(String(number)+'*');
  await expect(nav(page)).toHaveAccessibleDescription(/Recuento parcial/);
  if(browserName==='chromium') {
    await page.reload();
    await expect(badge(page)).toHaveText(String(number)+'*');
  }
  await page.locator('.news-feed h2 a').first().click();
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  await expect(badge(page)).toHaveText(String(number-1)+'*');
  await context.setOffline(false);
  await expect(badge(page)).toHaveText(String(number-1),{timeout:15000});
});

test('si guardar está restringido se distingue la sesión de un estado persistente', async ({page})=>{
  await page.addInitScript(key=>{
    const realSet=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value) {
      if(name===key) throw new DOMException('Almacenamiento restringido','SecurityError');
      return realSet.call(this,name,value);
    };
  }, unreadNewsKey);
  await page.goto('./#/novedades');
  await expect(page.getByText('El navegador impide guardar este estado.',{exact:false})).toBeVisible();
  await expect(badge(page)).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Novedades',exact:true})).toBeVisible();
  await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),unreadNewsKey)).toBeNull();
});

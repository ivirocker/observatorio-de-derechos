import { expect, test } from './fixtures';
import { readableSourceUrl } from '../../src/data/readable-sources';
test('todas las fichas del catálogo ofrecen solo fuentes documentales legibles', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('./#/parlamento');
  await expect(page.locator('.vote-card').first()).toBeVisible();
  const declared=Number((await page.getByRole('status').textContent())?.match(/\d[\d.]*/)?.[0].replaceAll('.',''));
  expect(declared).toBeGreaterThan(0);
  const links = new Map<string, { title: string; legal: string }>();
  for (;;) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await page.locator('.vote-card h2').evaluateAll(nodes => nodes.every(node => parseFloat(getComputedStyle(node).fontSize) <= 23))).toBe(true);
    for (const { link, title, legal } of await page.locator('.vote-card').evaluateAll(nodes => nodes.map(node => {
      const anchor = node.querySelector('h2 a')!;
      return { link: anchor.getAttribute('href')!, title: anchor.textContent!.trim(), legal: node.querySelector('.vote-legal-preview strong')!.textContent!.trim() };
    }))) links.set(link, { title, legal });
    const next = page.getByRole('button', { name: 'Siguiente', exact: true });
    if (!(await next.count()) || await next.isDisabled()) break;
    const first = await page.locator('.vote-card h2 a').first().getAttribute('href');
    await next.click();
    await expect(page.locator('.vote-card h2 a').first()).not.toHaveAttribute('href', first!);
  }
  expect(links.size).toBe(declared);
  console.log('Fichas auditadas: ' + links.size);
  let individual=0;
  for (const [link, { title, legal: expectedLegal }] of links) {
    await page.goto('./' + link);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Qué se votó', exact: true })).toBeVisible();
    const legal = page.getByRole('region', { name: 'Situación jurídica de la medida' });
    await expect(legal).toBeVisible();
    await expect(legal.locator('.vote-legal-label').first()).toBeVisible();
    const actualLegal = [...new Set(await legal.locator('.vote-legal-label').allTextContents())].join(' · ');
    expect(actualLegal, link + ' situación jurídica en listado y ficha').toBe(expectedLegal);
    await expect(page.getByText('Estado de la documentación',{exact:true})).toBeVisible();
    const citizen = page.locator('.citizen-summary');
    await expect(citizen).toBeVisible();
    await expect(citizen.locator('.citizen-verification')).toBeVisible();
    await expect(page.getByRole('heading',{name:'Lo esencial',exact:true})).toBeVisible();
    await expect(page.locator('.vote-topic-mark svg')).toBeVisible();
    await expect(page.locator('.vote-essential-grid > div')).toHaveCount(4);
    await expect(page.locator('.vote-reading-lead'),link+' lectura rápida').toBeVisible();
    if(await page.locator('.vote-reading-lead[data-reviewed="true"]').count())individual++;
    await expect(page.locator('.vote-reading-limit')).toContainText('Qué no significa esta votación');
    await expect(page.getByRole('navigation',{name:'Contenido de la ficha'})).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cronología de votaciones documentadas' })).toBeVisible();
    await expect(page.locator('.citizen-timeline [aria-current="step"]')).toBeVisible();
    for (const question of ['¿Qué se proponía?', '¿A quién afectaba?', '¿Qué ocurrió?', '¿Qué supuso en la práctica?']) {
      await expect(citizen.getByText(question, { exact: true })).toBeVisible();
    }
    expect(await citizen.locator('dd').evaluateAll(nodes => nodes.every(node => Boolean(node.textContent?.trim())))).toBe(true);
    await expect(page.getByRole('heading', { name: 'Resultado de la votación', exact: true })).toBeVisible();
    const layout = await page.locator('.vote-detail').evaluate(node => {
      const title = node.querySelector('h1')!;
      const style = getComputedStyle(title);
      return { width: document.documentElement.scrollWidth, size: parseFloat(style.fontSize),
        line: parseFloat(style.lineHeight), titleClipped: title.scrollHeight > title.clientHeight + 1,
        order: [...node.children].findIndex(child => child.classList.contains('vote-result')) <
          [...node.children].findIndex(child => child.classList.contains('vote-documentation')) };
    });
    expect(layout.width, link).toBe(320);
    expect(layout.size, link).toBeLessThanOrEqual(26);
    expect(layout.size, link).toBeGreaterThanOrEqual(22);
    expect(layout.line / layout.size, link).toBeGreaterThanOrEqual(1.2);
    expect(layout.titleClipped, link).toBe(false);
    expect(layout.order, link).toBe(true);
    const hrefs = await page.locator('main a[href]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')!));
    for (const href of hrefs) {
      if (href.startsWith('#/')) continue;
      expect(readableSourceUrl(href), link + ' → ' + href).toBe(href);
    }
    expect(hrefs.some(href => href.startsWith('https://'))).toBe(true);
    await expect(page.getByRole('button', { name: /exportar.*json/i })).toHaveCount(0);
  }
  console.log('Fichas con lectura individual: '+individual+' / '+links.size);
});

test('la navegación interna de la ficha conserva la ruta y el foco',async({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  const nav=page.getByRole('navigation',{name:'Contenido de la ficha'});
  const before=page.url();
  await nav.getByRole('button',{name:'Resultado',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Resultado de la votación',exact:true})).toBeFocused();
  expect(page.url()).toBe(before);
  await nav.getByRole('button',{name:'Por grupos',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Votos por grupo parlamentario'})).toBeFocused();
});

import { expect, test } from './fixtures';
import { readableSourceUrl } from '../../src/data/readable-sources';
test('todas las fichas del catálogo ofrecen solo fuentes documentales legibles', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('./#/parlamento');
  await expect(page.locator('.vote-card').first()).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Votaciones');
  const declared=Number((await page.locator('.vote-home-metrics dd').first().textContent())?.replaceAll('.',''));
  expect(declared).toBeGreaterThan(0);
  const links = new Map<string, { title: string; legal: string; effect: string }>();
  for (;;) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await page.locator('.vote-card h2').evaluateAll(nodes => nodes.every(node => parseFloat(getComputedStyle(node).fontSize) <= 23))).toBe(true);
    for (const { link, title, legal, effect } of await page.locator('.vote-card').evaluateAll(nodes => nodes.map(node => {
      const anchor = node.querySelector('h2 a')!;
      return { link: anchor.getAttribute('href')!, title: anchor.textContent!.trim(), legal: node.querySelector('.vote-legal-preview strong')!.textContent!.trim(), effect: node.querySelector('[data-vote-effect]')!.textContent!.trim() };
    }))) {
      expect(effect, title).toMatch(/^Efecto documentado: .+/);
      links.set(link, { title, legal, effect });
    }
    const next = page.getByRole('button', { name: 'Siguiente', exact: true });
    if (!(await next.count()) || await next.isDisabled()) break;
    const first = await page.locator('.vote-card h2 a').first().getAttribute('href');
    await next.click();
    await expect(page.locator('.vote-card h2 a').first()).not.toHaveAttribute('href', first!);
  }
  expect(links.size).toBe(declared);
  console.log('Fichas auditadas: ' + links.size);
  let individual=0;
  for (const [link, { title, legal: expectedLegal, effect }] of links) {
    await page.goto('./' + link);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    const citizen = page.locator('.citizen-summary');
    await expect(citizen.getByRole('heading', { name: 'Qué pasó y qué cambia', exact: true })).toBeVisible();
    await expect(citizen.getByText('¿A quién afecta?', { exact: true })).toBeVisible();
    await expect(citizen.locator('dd')).not.toBeEmpty();
    await expect(citizen.locator('.vote-brief-status')).toHaveText('Situación jurídica: ' + expectedLegal);
    await expect(citizen.locator('[data-vote-effect]')).toBeVisible();
    await expect(citizen.locator('[data-vote-effect]')).toHaveText(effect);
    await expect(page.locator('.vote-follow button')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Contenido de la ficha' })).toHaveCount(0);
    const more = page.locator('.vote-more');
    await expect(more).not.toHaveAttribute('open', '');
    await expect(page.locator('.vote-group-disclosure')).toHaveCount(0);
    const group = page.getByRole('region', { name: 'Votos por grupo parlamentario' });
    await expect(group).toBeVisible();
    const groupLayout = await group.evaluate(node => {
      const result = node.closest('.vote-result');
      const tally = result?.querySelector('.congress-tally-panel, .vote-assent');
      return Boolean(result && tally && (tally.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) && !node.closest('details'));
    });
    expect(groupLayout, link).toBe(true);
    if (await group.getByRole('table').count()) await expect(group.getByRole('table')).toBeVisible();
    else await expect(group).toContainText('Aún no hay un recuento por grupo documentado');
    await more.locator(':scope > summary').click();
    const legal = page.getByRole('region', { name: 'Qué pasó después' });
    await expect(legal).toBeVisible();
    const actualLegal = [...new Set(await legal.locator('.vote-legal-label').allTextContents())].join(' · ');
    // A single status is already visible in the summary; mixed statuses stay attached to each measure.
    expect(actualLegal, link + ' estados jurídicos distintos en el detalle').toBe(expectedLegal.includes(' · ') ? expectedLegal : '');
    const tallyContext = page.locator('.vote-tally-context');
    if (/\/congreso-(xv-130-10|15-20260930-s202-v10)(?:\?|$)/.test(link)) {
      await expect(tallyContext).toHaveText('Qué se votó: Devolver el proyecto al Gobierno, no aprobarlo.');
    } else await expect(tallyContext).toHaveCount(0);
    await expect(page.getByText('Estado de la documentación', { exact: true })).toHaveCount(0);
    await expect(page.locator('.vote-topic-mark svg')).toBeVisible();
    if (await page.locator('.vote-audit-reading').count()) individual++;
    await expect(more.locator('.vote-related-context')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Resultado de la votación', exact: true })).toBeVisible();
    const layout = await page.locator('.vote-detail').evaluate(node => {
      const title = node.querySelector('h1')!;
      const style = getComputedStyle(title);
      return { width: document.documentElement.scrollWidth, size: parseFloat(style.fontSize),
        line: parseFloat(style.lineHeight), titleClipped: title.scrollHeight > title.clientHeight + 1,
        order: [...node.children].findIndex(child => child.classList.contains('vote-result')) <
          [...node.children].findIndex(child => child.classList.contains('vote-more')) };
    });
    expect(layout.width, link).toBe(320);
    expect(layout.size, link).toBeLessThanOrEqual(26);
    expect(layout.size, link).toBeGreaterThanOrEqual(22);
    expect(layout.line / layout.size, link).toBeGreaterThanOrEqual(1.2);
    expect(layout.titleClipped, link).toBe(false);
    expect(layout.order, link).toBe(true);
    await more.locator('details').evaluateAll(nodes => nodes.forEach(node => { (node as HTMLDetailsElement).open = true; }));
    const hrefs = await page.locator('main a[href]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')!));
    const officialHrefs = hrefs.filter(href => href.startsWith('https://'));
    expect(officialHrefs, link + ' fuentes oficiales sin enlaces duplicados').toEqual([...new Set(officialHrefs)]);
    for (const href of hrefs) {
      if (href.startsWith('#/')) continue;
      expect(readableSourceUrl(href), link + ' → ' + href).toBe(href);
    }
    expect(hrefs.some(href => href.startsWith('https://'))).toBe(true);
    await expect(page.getByRole('button', { name: /exportar.*json/i })).toHaveCount(0);
  }
  console.log('Fichas con lectura individual: '+individual+' / '+links.size);
});

test('el desglose es visible y los detalles se abren con teclado sin cambiar de ruta', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  const before = page.url();
  const tally = page.locator('.vote-result');
  await expect(tally.locator('.vote-tally-context')).toHaveText('Qué se votó: Devolver el proyecto al Gobierno, no aprobarlo.');
  await expect(tally.getByRole('link', { name: 'Consultar el acta oficial' })).toBeVisible();
  await expect(tally.getByRole('table', { name: 'Recuento por grupo parlamentario' })).toBeVisible();
  await expect(page.getByText('Ver votos por grupo', { exact: true })).toHaveCount(0);
  for (const [label, heading] of [
    ['Ver detalles', 'Qué pasó después'],
  ]) {
    const control = page.getByText(label!, { exact: true });
    const detailsHeading = page.getByRole('heading', { name: heading!, exact: true });
    await expect(detailsHeading).toBeHidden();
    await control.focus();
    await page.keyboard.press('Enter');
    await expect(control).toBeFocused();
    await expect(detailsHeading).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(detailsHeading).toBeHidden();
  }
  expect(page.url()).toBe(before);
});


test('los votos sin adscripción acreditada no se atribuyen a un grupo', async ({ page }) => {
  for (const id of ['congreso-14-20200204-s5-v3', 'congreso-14-20200204-s5-v4']) {
    await page.goto('./#/parlamento/votaciones/' + id);
    const group = page.getByRole('region', { name: 'Votos por grupo parlamentario' });
    await expect(group.getByText('Grupo sin identificar', { exact: true })).toBeVisible();
    await expect(group).toContainText('Rosa María Medel Pérez y María del Carmen Pita Cárdenes');
    await expect(group).toContainText('consta el 5 de febrero');
    await expect(group.getByRole('link', { name: 'Consultar altas oficiales (BOCG)' })).toBeVisible();
  }
});

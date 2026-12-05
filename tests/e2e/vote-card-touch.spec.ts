import { expect, test } from './fixtures';

test('la superficie de la tarjeta abre su ficha y respeta favoritos, arrastre y teclado', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const card = page.locator('.vote-card').first();
  const link = card.locator('h2 a');
  await expect(link).toBeVisible();
  const href = (await link.getAttribute('href'))!;
  const initial = page.url();
  const favorite = card.locator('.favorite-button');
  const saved = await favorite.getAttribute('aria-pressed');
  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', saved === 'true' ? 'false' : 'true');
  expect(page.url()).toBe(initial);
  await favorite.click();
  await card.scrollIntoViewIfNeeded();
  const box = (await card.boundingBox())!;
  // Start in the left inner gutter; keep both points in the same card.
  await page.mouse.move(box.x + 7, box.y + 55);
  await page.mouse.down();
  await page.mouse.move(box.x + 7, box.y + 100, { steps: 8 });
  await page.mouse.up();
  expect(page.url()).toBe(initial);
  await card.click({ position: { x: 7, y: 55 } });
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  expect(new URL(page.url()).hash).toBe(href);
  await page.goto('./');
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.vote-detail h1')).toBeVisible();
  expect(new URL(page.url()).hash).toBe(href);
});

test.describe('gesto táctil real emulado', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test('deslizar sobre una tarjeta desplaza la lista sin abrirla; tocar el texto sí abre', async ({ page }) => {
    await page.goto('./');
    const card = page.locator('.vote-card').first();
    await expect(card).toBeVisible();
    await card.evaluate(element => element.scrollIntoView({ block: 'center' }));
    const initial = page.url();
    const box = (await card.boundingBox())!;
    const startY = Math.min(box.y + 130, 650);
    const x = box.x + 9;
    const client = await page.context().newCDPSession(page);
    const before = await page.evaluate(() => window.scrollY);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{x, y: startY}] });
    for (let distance = 20; distance <= 100; distance += 20) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{x, y: startY - distance}] });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 10);
    expect(page.url()).toBe(initial);
    await client.detach();
    const href = (await card.locator('h2 a').getAttribute('href'))!;
    await card.locator('.vote-legal-preview').tap();
    await expect(page.locator('.vote-detail h1')).toBeVisible();
    expect(new URL(page.url()).hash).toBe(href);
  });
});

for (const width of [320, 390]) {
  test('márgenes internos y texto visible en todas las fichas a ' + width + ' px', async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ colorScheme: width === 320 ? 'light' : 'dark', reducedMotion: 'reduce' });
    await page.goto('./');
    const links = new Set<string>();
    const first = page.locator('.vote-card h2 a').first();
    await expect(first).toBeVisible();
    for (;;) {
      const current = await first.getAttribute('href');
      for (const href of await page.locator('.vote-card h2 a').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')!))) links.add(href);
      const next = page.getByRole('button', { name: 'Siguiente', exact: true });
      if (!(await next.count()) || await next.isDisabled()) break;
      await next.click();
      await expect(first).not.toHaveAttribute('href', current!);
    }
    expect(links.size).toBeGreaterThanOrEqual(42);
    for (const href of links) {
      await page.goto('./' + href);
      await expect(page.locator('.vote-brief')).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      // Exercise nested disclosures too, not only the collapsed default.
      await page.locator('.vote-detail details').evaluateAll(nodes => {
        for (const node of nodes) (node as HTMLDetailsElement).open = true;
      });
      const issues = await page.locator('.vote-detail').evaluate(detail => {
        const issues: string[] = [];
        const panels = detail.querySelectorAll('.vote-hero,.vote-brief,.vote-result,.vote-explainer,.vote-documentation,.vote-legal-item,.vote-law-timeline');
        for (const panel of panels) {
          const box = panel.getBoundingClientRect();
          if (!box.width || !box.height) continue;
          const style = getComputedStyle(panel);
          if (parseFloat(style.paddingLeft) < 12 || parseFloat(style.paddingRight) < 12) issues.push(panel.className + ': margen inferior a 12 px');
          if (panel.scrollWidth > panel.clientWidth + 1) issues.push(panel.className + ': desbordamiento interno');
          const walker = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
          while (walker.nextNode()) {
            const node = walker.currentNode;
            if (!node.textContent?.trim() || node.parentElement?.closest('svg,thead,script,style,[hidden]')) continue;
            const range = document.createRange();
            range.selectNodeContents(node);
            for (const rect of range.getClientRects()) {
              if (rect.width && rect.height && (rect.left < box.left + 10 || rect.right > box.right - 10)) {
                issues.push(panel.className + ': texto junto al borde: ' + node.textContent.trim().slice(0, 60));
                break;
              }
            }
          }
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('desbordamiento de página');
        return [...new Set(issues)];
      });
      expect(issues, href).toEqual([]);
    }
  });
}

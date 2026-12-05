import { expect, test } from './fixtures';
import { readableSourceUrl } from '../../src/data/readable-sources';
test('todas las fichas del catálogo ofrecen solo fuentes documentales legibles', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('./#/parlamento');
  await expect(page.locator('.vote-card').first()).toBeVisible();
  const links = new Map<string, string>();
  for (;;) {
    for (const [link, title] of await page.locator('.vote-card h2 a').evaluateAll(nodes => nodes.map(node => [node.getAttribute('href')!, node.textContent!.trim()] as const))) links.set(link, title);
    const next = page.getByRole('button', { name: 'Siguiente', exact: true });
    if (!(await next.count()) || await next.isDisabled()) break;
    const first = await page.locator('.vote-card h2 a').first().getAttribute('href');
    await next.click();
    await expect(page.locator('.vote-card h2 a').first()).not.toHaveAttribute('href', first!);
  }
  expect(links.size).toBeGreaterThan(70);
  console.log('Fichas auditadas: ' + links.size);
  for (const [link, title] of links) {
    await page.goto('./' + link);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Qué se votó', exact: true })).toBeVisible();
    const hrefs = await page.locator('main a[href]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')!));
    for (const href of hrefs) {
      if (href.startsWith('#/')) continue;
      expect(readableSourceUrl(href), link + ' → ' + href).toBe(href);
    }
    expect(hrefs.some(href => href.startsWith('https://'))).toBe(true);
    await expect(page.getByRole('button', { name: /exportar.*json/i })).toHaveCount(0);
  }
});

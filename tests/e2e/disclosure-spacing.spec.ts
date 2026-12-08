import type { Locator } from '@playwright/test';
import { expect, test } from './fixtures';

async function singleBorder(panel: Locator) {
  await expect(panel).toBeVisible();
  const header = panel.locator(':scope > summary');
  await expect(panel).toHaveCSS('border-top-width', '0px');
  await expect(header).toHaveCSS('border-top-width', '1px');
  expect((await header.boundingBox())!.height).toBeGreaterThanOrEqual(44);
}

for (const [width, colorScheme] of [[320, 'light'], [390, 'dark'], [1280, 'light']] as const) {
  test(`separación y borde de desplegables a ${width} px (${colorScheme})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme });
    for (const id of ['congreso-xv-130-10', 'congreso-xv-89-1']) {
      await page.goto('./#/parlamento/votaciones/' + id);
      const panel = page.locator('.vote-more');
      await singleBorder(panel);
      await expect(panel).toHaveJSProperty('open', false);
      expect(await panel.evaluate(el =>
        el.getBoundingClientRect().top - el.previousElementSibling!.getBoundingClientRect().bottom
      )).toBeGreaterThanOrEqual(22);
      await panel.locator(':scope > summary').focus();
      await page.keyboard.press('Enter');
      await expect(panel.getByRole('heading', { name: 'Fuentes oficiales' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }

    await page.goto('./#/parlamento');
    const filters = page.locator('.vote-more-filters');
    await singleBorder(filters);
    expect(await filters.evaluate(el =>
      el.getBoundingClientRect().top - el.previousElementSibling!.getBoundingClientRect().bottom
    )).toBeGreaterThanOrEqual(12);
    await filters.locator(':scope > summary').click();
    await expect(filters.getByLabel('Situación jurídica', { exact: true })).toBeVisible();

    await page.goto('./#/novedades');
    const latest = page.locator('.news-feature');
    await singleBorder(latest);
    await expect(latest).toHaveJSProperty('open', true);
    await singleBorder(page.locator('.news-other'));
    await expect(page.locator('.news-other')).toHaveJSProperty('open', false);

    await page.goto('./#/comparador');
    const comparison = page.locator('.comparison-control');
    await singleBorder(comparison.nth(0));
    await singleBorder(comparison.nth(1));
    await comparison.nth(0).locator(':scope > summary').click();
    await expect(page.locator('.comparison-options input').first()).toBeVisible();

    await page.goto('./#/seguimiento');
    const personal = page.locator('.personal-data');
    await singleBorder(personal);
    await personal.locator(':scope > summary').click();
    await expect(personal.getByRole('button', { name: 'Exportar preferencias' })).toBeVisible();

    await page.goto('./#/fuentes');
    await singleBorder(page.locator('.documentary-coverage'));
    await singleBorder(page.locator('.news-source-status'));
  });
}

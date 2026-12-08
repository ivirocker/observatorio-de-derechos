import { expect, test } from './fixtures';

const entries = [
  ['congreso-14-20200204-s5-v3', 'Vigencia finalizada'],
  ['congreso-14-20200204-s5-v4', 'Vigencia finalizada'],
  ['congreso-14-20200218-s8-v2', 'En vigor'],
  ['congreso-xiv-s50-v16', 'En vigor'],
  ['congreso-xiv-eutanasia-conjunto', 'En vigor'],
] as const;

for (const width of [320, 390, 1280]) {
  test('cotejo visual de los cinco actos nominales: ' + width + ' px', async ({ page }, info) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 844 });
    for (const [id, legal] of entries) {
      const response = await page.goto('./#/parlamento/votaciones/' + id);
      expect(response?.status() ?? 200, id).toBe(200);
      await expect(page.locator('.citizen-summary')).toBeVisible();
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('.vote-brief-status')).toContainText(legal);
      const group = page.getByRole('region', { name: 'Votos por grupo parlamentario' });
      await expect(group.getByRole('table', { name: 'Recuento por grupo parlamentario' })).toBeVisible();
      expect(await group.locator('tbody tr').count(), id).toBeGreaterThan(0);
      if (id.includes('20200204')) {
        const note = group.getByText(/Los dos votos a favor sin grupo corresponden/);
        await expect(note).toContainText('5 de febrero');
        await expect(note).toContainText('fuera del recuento por grupos');
        await expect(note.getByRole('link', { name: 'Consultar altas oficiales (BOCG)' }))
          .toHaveAttribute('href', 'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-30.PDF#page=5');
      }
      await page.locator('.vote-more > summary').click();
      await expect(page.getByRole('region', { name: 'Qué pasó después' })).toBeVisible();
      // The essential-ficha policy permits omission of unsupported complementary comparisons.
      const comparison = page.locator('.citizen-comparison');
      if (await comparison.count()) {
        await expect(comparison).toContainText('Situación anterior');
        await expect(comparison.getByText('Resultado:',{exact:true})).toHaveCount(0);
        await expect(page.locator('[data-vote-effect]')).toBeVisible();
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await page.screenshot({ path: info.outputPath(id + '-' + width + '.png'), fullPage: true });
    }
  });
}

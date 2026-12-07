import { expect, test } from './fixtures';

test('la documentación de la votación distingue los seis textos del BOE', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('./#/parlamento/votaciones/congreso-15-20260127-s156-v1');
  await page.getByText('Ver detalles', { exact: true }).click();
  const documents = page.getByRole('region', { name: 'Documentación oficial' });
  await expect(documents).toBeVisible();

  for (const [label, address] of [
    ['Real Decreto-ley 16/2025 · Medidas de protección', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2025-26458'],
    ['Resolución de derogación del Real Decreto-ley 16/2025', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2024'],
    ['Real Decreto-ley 2/2026 · Protección frente a desahucios y otras medidas', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-2547'],
    ['Resolución de derogación del Real Decreto-ley 2/2026', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-4667'],
    ['Real Decreto-ley 3/2026 · Revalorización de las pensiones (texto consolidado)', 'https://www.boe.es/buscar/act.php?id=BOE-A-2026-2548'],
    ['Resolución de convalidación del Real Decreto-ley 3/2026', 'https://boe.es/diario_boe/txt.php?id=BOE-A-2026-4668'],
  ]) {
    const link = documents.getByRole('link', { name: label!, exact: true });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', address!);
  }
  await expect(documents.getByRole('link', { name: /Texto oficial del BOE · \d+/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

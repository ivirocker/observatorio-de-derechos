import { expect, test } from './fixtures';

test('el contexto de la votación conserva la comparación, la corrección histórica y las fuentes de la norma', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  const context = page.locator('.vote-context');
  await context.locator(':scope > summary').click();
  const proposal = context.getByRole('region', { name: 'Propuesta', exact: true });
  await expect(proposal.getByText('Contenido de la propuesta pendiente de documentación.', { exact: false })).toBeVisible();
  const corrections = context.getByRole('region', { name: 'Historial de correcciones' });
  await corrections.getByText('Consultar correcciones de esta ficha').focus();
  await page.keyboard.press('Enter');
  await expect(corrections.getByRole('link', { name: 'Corrección en el corte 2026-12-03.2' })).toBeVisible();
  await expect(corrections.getByText(/Se acredita la iniciativa conjunta/)).toBeVisible();
  await context.getByText('Consultar fuentes y localizadores', { exact: false }).click();
  await expect(context.getByRole('region', { name: 'Fuentes oficiales' }).locator('a[href*="BOE-A-2024-3099"]')).toBeVisible();
  await context.getByText('Consultar hitos y actuaciones', { exact: true }).click();
  await expect(context.locator('a[href*="senado.es"]')).toHaveCount(0);
  const approval = context.locator('.right-timeline li').filter({ has: page.locator('time[datetime="2024-01-25"]') });
  await expect(approval).toHaveCount(1);
  await expect(approval).toContainText('Aprobación de la disposición');
  await expect(page.getByText(/Cómo me afecta|Votos individuales|Votos por partido/)).toHaveCount(0);
});

test('distingue el voto del Congreso de los hitos de iniciativa, aprobación y ejecución', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/congreso-xiv-voto-exterior-sesion-186-068');
  await expect(page.getByText('339', { exact: true })).toBeVisible();
  await page.locator('.vote-context > summary').click();
  await page.getByText('Consultar hitos y actuaciones', { exact: true }).click();
  const acts = page.getByRole('region', { name: 'Actuaciones documentadas' });
  await expect(acts.getByText('Iniciativa legislativa', { exact: true })).toBeVisible();
  await expect(acts.getByText('Aprobación de la disposición', { exact: true })).toBeVisible();
  await expect(acts.getByText('Ejecución', { exact: true })).toBeVisible();
  await expect(acts.getByText('Junta Electoral Central', { exact: false }).first()).toBeVisible();
  await expect(acts.locator('a[href*="BOE-A-2023-8463"]')).toBeVisible();
  const approval = page.locator('.right-timeline li').filter({ has: page.locator('time[datetime="2022-09-21"]') });
  await expect(approval).toHaveCount(1);
  await expect(approval).toContainText('Aprobación de la disposición');
});

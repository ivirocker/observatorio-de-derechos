import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures';

test('la ficha jurídica abre su corrección histórica y exporta el registro con sus fuentes', async ({ page }) => {
  await page.goto('./#/cambios/reforma-articulo-49-2024');
  const detail = page.locator('.right-detail');
  await expect(detail.getByRole('heading', { level: 1 })).toHaveText('Reforma del artículo 49 de la Constitución');
  const proposal = detail.getByRole('region', { name: 'Propuesta', exact: true });
  await expect(proposal.getByText('Contenido de la propuesta pendiente de documentación.', { exact: false })).toBeVisible();
  const corrections = detail.getByRole('region', { name: 'Historial de correcciones' });
  await corrections.getByText('Consultar correcciones de esta ficha').focus();
  await page.keyboard.press('Enter');
  await expect(corrections.getByRole('link', { name: 'Corrección en el corte 2026-12-03.2' })).toBeVisible();
  await expect(corrections.getByText(/Se acredita la iniciativa conjunta/)).toBeVisible();

  const actions = detail.getByRole('region', { name: 'Compartir y guardar' });
  const follow = actions.getByRole('button', { name: /^Seguir / });
  await follow.click();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  const download = page.waitForEvent('download');
  await actions.getByRole('button', { name: 'Exportar ficha en JSON' }).click();
  const result = JSON.parse(await readFile(await (await download).path(), 'utf8'));
  expect(result.results[0].ficha.id).toBe('reforma-articulo-49-2024');
  expect(result.results[0].fuentes.some(({ url }: { url: string }) => url.includes('BOE-A-2024-3099'))).toBe(true);
});

test('el rechazo de jornada conserva su resultado, las condiciones y la disponibilidad real de los votos', async ({ page }) => {
  await page.goto('./#/iniciativas/congreso-xv-121-000058');
  const detail = page.locator('.right-detail');
  await expect(detail.getByRole('heading', { level: 1 })).toHaveText('Reducción de la jornada laboral a 37,5 horas');
  await expect(detail.getByRole('region', { name: 'Resultado real', exact: true })).toContainText('La devolución impidió que el nuevo límite se incorporase');
  const limits = detail.getByRole('region', { name: 'Requisitos, excepciones y límites' });
  await limits.getByText('Consultar condiciones documentadas', { exact: true }).click();
  await expect(limits.getByText(/la jornada pactada y las reglas transitorias/)).toBeVisible();
  const votes = detail.getByRole('region', { name: 'Votaciones parlamentarias' });
  await expect(votes.locator('meter')).toHaveCount(3);
  await expect(votes.getByRole('table', { name: 'Recuento por grupo parlamentario' })).toBeHidden();
  await votes.getByText('Votos por grupo parlamentario', { exact: true }).click();
  await expect(votes.getByRole('table', { name: 'Recuento por grupo parlamentario' })).toBeVisible();
  await votes.getByText('Votos por partido', { exact: true }).click();
  await expect(votes.getByText('Desglose pendiente de acreditar.')).toBeVisible();
  await votes.getByText('Voto individual', { exact: true }).click();
  await expect(votes.getByText('La reutilización de datos nominales está pendiente de revisión.')).toBeVisible();
});

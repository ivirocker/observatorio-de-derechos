import { expect, test } from './fixtures';

test('el contexto de la votación conserva la comparación, la corrección histórica y las fuentes de la norma', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  const context = page.locator('.vote-context');
  await page.getByText('Ver detalles', { exact: true }).click();
  await context.locator(':scope > summary').click();
  await expect(context.getByRole('region', { name: '¿A quién afecta esta medida?' })).toContainText(/personas con discapacidad/i);
  const proposal = context.getByRole('region', { name: 'Propuesta', exact: true });
  await expect(proposal.getByText('Contenido de la propuesta pendiente de documentación.', { exact: false })).toBeVisible();
  await expect(context.getByRole('region', { name: 'Historial de correcciones' })).toHaveCount(0);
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
  await page.getByText('Ver detalles', { exact: true }).click();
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

test('la ficha móvil muestra el colectivo de la enmienda y su fuente, sin heredarlo del tema', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./#/parlamento/votaciones/congreso-14-20220203-s149-v1');
  const scope = page.locator('.citizen-summary-facts > div').filter({ has: page.getByText('¿A quién afecta?', { exact: true }) });
  await expect(scope).toContainText('Mujeres que acuden a centros acreditados para interrumpir un embarazo');
  await expect(scope.getByRole('link', { name: 'Fuente sobre los colectivos' })).toHaveAttribute('href', /BOCG-14-B-167-4/);
  await page.goto('./#/parlamento/votaciones/congreso-14-20230518-s262-v2');
  await expect(scope).toContainText('Clientes que reclaman por incumplimientos de normas de conducta o cláusulas abusivas');
  await expect(scope.getByRole('link', {name:'Fuente sobre los colectivos'})).toHaveAttribute('href', /BOCG-14-A-134-5\.PDF#page=62$/);
  await page.goto('./#/parlamento/votaciones/congreso-15-20260212-s159-v1');
  await expect(page.getByRole('heading',{name:'Votación fuera del alcance del Observatorio'})).toBeVisible();
});

test('las fichas explican el alcance de las medidas posteriores sin confundir bases con cuotas', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/congreso-15-20260127-s156-v1');
  await expect(page.getByRole('region', { name: 'Qué pasó y qué cambia' }).getByText('el BOE fecha la derogación el 28 de febrero de 2026', { exact: false })).toBeVisible();

  await page.goto('./#/parlamento/votaciones/congreso-14-20220825-s196-v2');
  await page.getByText('Ver detalles', { exact: true }).click();
  const reading = page.locator('.vote-audit-reading');
  await expect(reading.getByText('La base sirve para calcular la cuota', { exact: false })).toBeVisible();
  await expect(reading).toContainText('2023–2025');
  await expect(reading.locator('a[href*="BOE-A-2026-7296"]')).toBeVisible();
});

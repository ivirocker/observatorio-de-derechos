import { expect, test } from './fixtures';

test('el artículo 49 conserva colectivos, resultado y BOE en bloques breves', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  await expect(page.locator('.citizen-summary-facts')).toContainText(/personas con discapacidad/i);
  await page.getByText('Ver detalles', { exact: true }).click();
  await expect(page.getByRole('region',{name:'Qué pasó después'})).toBeVisible();
  await expect(page.locator('.vote-detail a[href*="BOE-A-2024-3099"]').first()).toHaveAttribute('href',/BOE-A-2024-3099/);
  const dates=page.locator('.vote-law-timeline');
  await expect(dates.getByText('25 de enero de 2024',{exact:true})).toBeVisible();
  await expect(dates.getByText('Aprobación de la disposición',{exact:true})).toBeVisible();
  await expect(page.locator('.vote-more a[href*="senado.es"]')).toHaveCount(0);
  await expect(page.getByText(/Historial de correcciones|Cómo me afecta|Votos individuales|Votos por partido/)).toHaveCount(0);
});

test('el voto exterior conserva los hitos de aprobación y aplicación documentada', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/congreso-xiv-voto-exterior-sesion-186-068');
  await expect(page.getByText('339', { exact: true })).toBeVisible();
  await page.getByText('Ver detalles', { exact: true }).click();
  const dates=page.locator('.vote-law-timeline');
  await expect(dates.getByText('Aprobación de la disposición',{exact:true})).toBeVisible();
  await expect(dates.getByText('Aplicación documentada',{exact:true})).toBeVisible();
  await expect(dates.getByText(/Junta Electoral Central/)).toBeVisible();
  await expect(page.locator('.vote-detail a[href*="BOE-A-2023-8463"]').first()).toHaveAttribute('href',/BOE-A-2023-8463/);
});

test('la ficha móvil muestra el colectivo de la enmienda y su fuente, sin heredarlo del tema', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('./#/parlamento/votaciones/congreso-14-20220203-s149-v1');
  const scope = page.locator('.citizen-summary-facts > div').filter({ has: page.getByText('¿A quién afecta?', { exact: true }) });
  await expect(scope).toContainText('Mujeres que acuden a centros acreditados para interrumpir un embarazo');
  await expect(scope.getByRole('link', { name: 'Fuente sobre los colectivos' })).toHaveAttribute('href', /BOCG-14-B-167-4/);
  await page.goto('./#/parlamento/votaciones/congreso-14-20230518-s262-v2');
  await expect(scope).toContainText('Falta confirmar los colectivos de las enmiendas exactas');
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
  await expect(page.getByRole('region',{name:'Fuentes oficiales'}).locator('a[href*="BOE-A-2026-7296"]').first()).toBeVisible();
});

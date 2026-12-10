import { expect, test } from './fixtures';

test('la búsqueda global entiende lenguaje cotidiano aunque el título use otros términos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/parlamento');
  await page.getByRole('button', { name: 'Buscar en el Observatorio' }).click();
  const dialog = page.getByRole('dialog', { name: 'Buscar votaciones' });
  await dialog.getByRole('searchbox').fill('37 horas y media');
  await dialog.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Reducción de la jornada laboral a 37,5 horas', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quitar filtro: Búsqueda: 37 horas y media' })).toBeVisible();
});

test('«alquiler» y «paro» encuentran medidas documentadas con otros títulos', async ({ page }) => {
  await page.goto('./#/parlamento?q=alquiler');
  await expect(page.getByRole('link', { name: 'Prórroga de medidas sociales, tributarias y de Seguridad Social', exact: true })).toBeVisible();
  await page.goto('./#/parlamento?q=paro');
  await expect(page.getByRole('link', { name: 'Reforma del subsidio por desempleo: supresión del mes de espera', exact: true })).toBeVisible();
});

test('distingue un filtro sin coincidencias de una búsqueda sin fichas en el catálogo', async ({ page }) => {
  await page.goto('./#/parlamento?q=37.5h&year=2020');
  await expect(page.getByText('Hay coincidencias si quitas los demás filtros.', { exact: false })).toBeVisible();
  await page.getByRole('link', { name: 'Quitar filtros y mantener la búsqueda' }).click();
  await expect(page.getByRole('link', { name: 'Reducción de la jornada laboral a 37,5 horas', exact: true })).toBeVisible();
  expect(new URL(page.url()).hash).toBe('#/parlamento?q=37.5h');
  await page.goto('./#/parlamento?q=sincoincidencia8389&year=2020');
  await expect(page.getByText('El catálogo aún no tiene fichas que coincidan con esta búsqueda.', { exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Quitar filtros y mantener la búsqueda' })).toHaveCount(0);
});

test('la reforma laboral conserva su enlace histórico y se abre por su alias oficial', async ({ page }) => {
  const historical = 'congreso-xiv-rdl-32-2021-convalidacion';
  await page.goto('./#/parlamento?q=reforma%20laboral');
  const results = page.locator('a[href*="/votaciones/' + historical + '?"]');
  await expect(results).toHaveCount(1);
  await results.click();
  const heading = page.getByRole('heading', { level: 1, name: 'Limitación de las causas del contrato de duración determinada', exact: true });
  await expect(heading).toBeVisible();
  expect(new URL(page.url()).hash).toContain(historical);
  await page.goto('./#/parlamento/votaciones/congreso-14-20220203-s149-v20');
  await expect(heading).toBeVisible();
});

import { readFile } from 'node:fs/promises';
import { expect, test } from './fixtures';

const title = 'Reducción de la jornada laboral a 37,5 horas';
const path = './#/iniciativas/congreso-xv-121-000058';

test('abre la iniciativa rechazada, acredita el sentido de la devolución y compara los tres estados', async ({ page }) => {
  await page.goto('./#/cambios?q=reduccion+jornadas&category=laboral&outcome=rejected&group=congreso-xv-popular&direction=for');
  await expect(page.getByRole('status')).toHaveText('1 resultado');
  const card = page.getByRole('region', { name: 'Resultados del catálogo' }).getByRole('article');
  await expect(card.getByText('Proyecto rechazado', { exact: true })).toBeVisible();
  await expect(card.getByText('Sin efecto jurídico directo', { exact: true })).toBeVisible();
  await expect(card.getByText('Sin promulgación', { exact: true })).toBeVisible();
  await card.getByRole('link', { name: title }).click();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByText('Proyecto rechazado', { exact: true })).toBeVisible();
  await expect(page.getByText('Sin efecto jurídico directo', { exact: true })).toBeVisible();
  await expect(page.getByText('Qué significaba votar a favor')).toBeVisible();
  await expect(page.getByText('178', { exact: true })).toBeVisible();
  await page.getByText('Votos por grupo parlamentario', { exact: true }).click();
  await expect(page.getByRole('row', { name: /^Mixto/ })).toContainText('8');
  await page.getByRole('link', { name: 'Ficha de la votación' }).click();
  await expect(page).toHaveURL(/parlamento\/votaciones\/congreso-xv-130-10$/);
  await page.getByRole('link', { name: title }).click();
  await page.getByRole('link', { name: 'Abrir comparador' }).click();
  await expect(page.getByRole('heading', { name: 'Situación resultante', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cambio propuesto', exact: true })).toBeVisible();
  await expect(page.getByText('-2,5 horas', { exact: false })).toBeVisible();
  await expect(page.getByText('0 horas · jornada ordinaria semanal en promedio anual', { exact: true })).toBeVisible();
});

test('conserva una URL propia para una votación vinculada al catálogo anterior', async ({ page }) => {
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  await expect(page.getByRole('heading', { name: 'Resultado de la votación' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Consultar el acta oficial' })).toHaveAttribute('href', /^https:\/\/www\.congreso\.es\//);
  await expect(page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución', exact: true })).toBeVisible();
});

test('encuentra una moción por expediente y distingue su aprobación de la entrada en vigor', async ({ page }) => {
  await page.goto('./#/parlamento?q=173%2F000073&year=2025');
  await expect(page.getByRole('status')).toHaveText('1 votación documentada');
  await page.getByRole('link', { name: 'Votación final' }).click();
  await expect(page.getByRole('heading', { name: 'Votación final', exact: true })).toBeVisible();
  await expect(page.getByText('315', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Financiación de la atención sanitaria a migrantes que llegan a Canarias' }).click();
  await expect(page.getByText('Iniciativa no vinculante', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Sin efecto jurídico directo', { exact: true }).first()).toBeVisible();
});

test('exporta el resultado filtrado con la versión, las fuentes y el enlace directo', async ({ page }) => {
  await page.goto('./#/cambios?q=jornada&outcome=rejected');
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  const index = await page.request.get('./data/parliamentary/index.json');
  await expect(index).toBeOK();
  const { dataVersion } = await index.json() as { dataVersion: string };
  for (const format of ['CSV', 'JSON']) {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Exportar ' + format }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('observatorio-resultados.' + format.toLowerCase());
    const body = await readFile(await file.path(), 'utf8');
    expect(body).toContain('congreso-xv-121-000058');
    expect(body).toContain('congreso.es');
    expect(body).toContain(dataVersion);
    if (format === 'JSON') expect(JSON.parse(body).results).toHaveLength(1);
  }
});

test('abre la ficha sin red tras descargar el corte parlamentario', async ({ page, context }) => {
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.getByText('Copia parlamentaria sin conexión', { exact: false })).toBeVisible();
});

for (const width of [320, 360, 390, 800, 1440]) {
  test('ficha y desglose accesibles sin desbordamiento a ' + width + ' px', async ({ page }, info) => {
    await page.setViewportSize({ width, height: width < 800 ? 860 : 1000 });
    if (width === 360) await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    const groups = page.getByText('Votos por grupo parlamentario', { exact: true });
    await groups.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('table', { name: 'Recuento por grupo parlamentario' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (process.env.OBSERVATORIO_CAPTURE === '1') {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: info.outputPath('jornada-' + width + '.png'), fullPage: true });
    }
  });
}

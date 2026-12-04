import { expect, test } from './fixtures';

const detail = '#/cambios/reforma-articulo-49-2024';
const comparison = '#/comparador?id=gastos-agencia-arrendador-2023';
const pages = [
  ['', 'Derechos en España, documentados.'],
  ['#/panorama', 'Panorama de los derechos'],
  ['#/cambios', 'Explorador de derechos'],
  [detail, 'Reforma del artículo 49 de la Constitución'],
  ['#/cronologia', 'Cronología'],
  [comparison, 'Comparador antes y después'],
  ['#/parlamento', 'Actividad parlamentaria'],
  ['#/novedades', 'Novedades semanales'],
  ['#/metodologia', 'Metodología'],
  ['#/fuentes', 'Fuentes y transparencia'],
] as const;

test('carga las diez vistas mediante enlaces directos bajo la base de Pages', async ({ page }) => {
  for (const [path, title] of pages) {
    await page.goto('./' + path);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page).toHaveTitle(new RegExp(title === pages[0][1] ? 'Observatorio de Derechos' : title));
  }
});

test('combina filtros, conserva el enlace y ofrece el filtro por partido documentado', async ({ page }) => {
  await page.goto('./#/cambios');
  await page.getByRole('searchbox').fill('articulo 49');
  await page.getByLabel('Año de publicación').selectOption('2024');
  await expect(page.getByRole('status')).toHaveText('1 resultado');
  await expect(page.getByLabel('Partido documentado')).toBeEnabled();
  await expect(page).toHaveURL(/q=articulo\+49&year=2024/);
  await page.reload();
  await expect(page.getByRole('searchbox')).toHaveValue('articulo 49');
  await expect(page.getByLabel('Año de publicación')).toHaveValue('2024');
  await page.getByRole('link', { name: 'Borrar filtros' }).click();
  await expect(page.getByRole('searchbox')).toBeEmpty();
  await expect(page.getByLabel('Año de publicación')).toHaveValue('');
});

test('cuenta fichas en el panorama y ofrece una tabla equivalente al gráfico', async ({ page }) => {
  await page.goto('./#/panorama');
  const chart = page.getByRole('region', { name: 'Fichas por año' });
  const total = await page.getByText('Fichas documentadas', { exact: true }).locator('..').locator('dd').innerText();
  await chart.getByText('Ver tabla de datos', { exact: true }).click();
  const table = chart.getByRole('table');
  const rows = await table.locator('tbody td').allTextContents();
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.reduce((sum, count) => sum + Number(count.trim()), 0)).toBe(Number(total.replace(/\D/g, '')));
  await page.getByRole('combobox', { name: 'Año de publicación', exact: true }).selectOption('2024');
  await expect(page.getByText('Fichas del año 2024')).toBeVisible();
  await chart.getByRole('link', { name: '2024', exact: true }).click();
  await expect(page.getByRole('combobox', { name: 'Año de publicación', exact: true })).toHaveValue('2024');
});

test('navega desde una ficha a la comparación y a las fuentes de sus hitos', async ({ page }) => {
  await page.goto('./' + detail);
  await page.getByRole('link', { name: 'Abrir comparador' }).click();
  const comparisonRegion = page.getByRole('region', { name: 'Antes y después' });
  await expect(comparisonRegion.getByRole('heading', { name: 'Antes', exact: true })).toBeVisible();
  await expect(comparisonRegion.getByRole('heading', { name: 'Después', exact: true })).toBeVisible();
  await comparisonRegion.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución Española', exact: true }).click({ trial: true });
  await page.getByRole('link', { name: 'Abrir ficha completa' }).click();
  await page.getByRole('link', { name: 'Ver cronología de la ficha' }).click();
  await page.getByLabel('Tipo de hito').selectOption('Publicación');
  await expect(page.getByRole('status')).toHaveText('1 hito documentado');
  await page.getByText('Fuentes del hito', { exact: true }).click();
  await expect(page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución Española', exact: true }))
    .toHaveAttribute('href', 'https://www.boe.es/buscar/doc.php?id=BOE-A-2024-3099');
});

test('móvil permite usar teclado, abrir el menú, leer los votos y mantener el tema', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const toggle = page.getByRole('button', { name: 'Modo oscuro' });
  const summary = page.locator('.mobile-menu summary');
  for (const control of [toggle, summary, page.getByRole('link', { name: 'Explorar los derechos' })]) {
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await summary.focus();
  await expect(summary).toBeFocused();
  expect(await summary.evaluate((element) => getComputedStyle(element).outlineWidth)).toBe('3px');
  await page.keyboard.press('Enter');
  const parliament = page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Parlamento' });
  await parliament.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1, name: 'Actividad parlamentaria' })).toBeVisible();
  await page.getByLabel('Cámara').selectOption('Senado de España');
  const table = page.getByRole('table');
  await expect(table.getByRole('rowheader').first()).toContainText('Senado de España');
  await expect(table.getByText('Congreso de los Diputados', { exact: true })).toHaveCount(0);
  await expect(table).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await toggle.click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByLabel('Cámara')).toHaveValue('Senado de España');
});

function contrast(first: string, second: string) {
  function luminance(hex: string) {
    const channels = hex.trim().slice(1).match(/.{2}/g)?.map((pair) => Number.parseInt(pair, 16) / 255) ?? [];
    const [red = 0, green = 0, blue = 0] = channels.map((value) =>
      value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4,
    );
    return .2126 * red + .7152 * green + .0722 * blue;
  }
  const ratios = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((ratios[0] ?? 0) + .05) / ((ratios[1] ?? 0) + .05);
}

test('contrasta los pares de texto, botones y foco de ambos temas', async ({ page }) => {
  await page.goto('./');
  const theme = page.getByRole('button', { name: 'Modo oscuro' });
  const pairs = [
    ['ink', 'canvas', 4.5], ['muted', 'canvas', 4.5], ['accent', 'canvas', 4.5],
    ['muted', 'paper', 4.5], ['accent', 'accent-wash', 4.5], ['action-ink', 'action', 4.5],
    ['register-muted', 'register', 4.5], ['register-ink', 'register', 4.5],
    ['register-bar', 'register-track', 3], ['control-line', 'paper', 3], ['focus', 'paper', 3],
  ] as const;
  for (const mode of ['light', 'dark']) {
    if (mode === 'dark') await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    const variables = await page.evaluate((names) => {
      const style = getComputedStyle(document.documentElement);
      return Object.fromEntries(names.map((name) => [name, style.getPropertyValue('--' + name)]));
    }, pairs.flatMap(([foreground, background]) => [foreground, background]));
    for (const [foreground, background, minimum] of pairs) {
      expect(contrast(variables[foreground]!, variables[background]!), mode + ': ' + foreground + ' / ' + background)
        .toBeGreaterThanOrEqual(minimum);
    }
  }
});

test('captura la interfaz en escritorio, tableta y móvil y revisa desbordamientos', async ({ page }, testInfo) => {
  const frames = [
    { path: '', name: 'inicio-desktop', width: 1440, height: 950, dark: false },
    { path: '#/panorama', name: 'panorama-desktop', width: 1440, height: 1050, dark: false },
    { path: '#/cambios?year=2024', name: 'explorador-tableta', width: 800, height: 1000, dark: false },
    { path: '#/cronologia?id=reforma-articulo-49-2024', name: 'cronologia-tableta', width: 800, height: 1000, dark: false },
    { path: '', name: 'inicio-movil', width: 390, height: 844, dark: false },
    { path: detail, name: 'ficha-movil', width: 360, height: 844, dark: false },
    { path: comparison, name: 'comparador-movil-oscuro', width: 390, height: 844, dark: true },
    { path: '#/parlamento', name: 'parlamento-movil-oscuro', width: 390, height: 844, dark: true },
    { path: '#/fuentes', name: 'fuentes-movil-estrecho', width: 320, height: 780, dark: true },
  ];
  for (const { path, name, width, height, dark } of frames) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' });
    await page.goto('./?captura=' + encodeURIComponent(name) + path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', dark ? 'dark' : 'light');
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    expect(await page.evaluate(() => document.documentElement.scrollWidth), name).toBe(width);
    await page.screenshot({ path: testInfo.outputPath(name + '.png'), animations: 'disabled' });
  }
});


for (const width of [320, 390, 768, 800, 1024, 1280, 1920]) {
  test(`mantiene el logotipo accesible y alineado a ${width} px en ambos temas`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 844 });
    const header = page.getByRole('banner');
    const brand = header.getByRole('link', { name: 'Observatorio de Derechos', exact: true });
    const footerBrand = page.getByRole('contentinfo').getByRole('link', { name: 'Observatorio de Derechos', exact: true });
    const controls = header.locator('.header-controls');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const navigations = await page.evaluate(() => performance.timeOrigin);

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await expect(brand).toHaveAccessibleName('Observatorio de Derechos');
      for (const link of [brand, footerBrand]) {
        const image = link.locator('img:visible');
        await expect(image).toHaveCount(1);
        await expect(image).toHaveAttribute('src', new RegExp(`/brand/logo-${colorScheme}\\.svg$`));
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(1100);
        const box = (await image.boundingBox())!;
        expect(Math.abs(box.width - box.height)).toBeLessThan(1);
      }
      const brandBox = (await brand.boundingBox())!;
      const controlsBox = (await controls.boundingBox())!;
      expect(brandBox.x + brandBox.width).toBeLessThanOrEqual(controlsBox.x);
      expect(Math.abs(brandBox.y + brandBox.height / 2 - controlsBox.y - controlsBox.height / 2)).toBeLessThan(2);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await header.screenshot({ path: testInfo.outputPath(`marca-${width}-${colorScheme}.png`), animations: 'disabled' });
    }
    const name = brand.locator('.brand-name');
    if (width === 320) await expect(name).toBeHidden();
    else await expect(name).toBeVisible();
    await expect(page.locator('#brand-favicon')).toHaveAttribute('href', /\/brand\/favicon\.svg$/);
    await page.getByRole('button', { name: 'Modo oscuro' }).click();
    await expect(brand.locator('img:visible')).toHaveClass('brand-light');
    await expect(page.locator('#brand-favicon')).toHaveAttribute('href', /\/brand\/logo-light\.svg$/);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(navigations);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
}

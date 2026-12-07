import { expect, test } from './fixtures';

const profiles = [
  { name: 'móvil estrecho', width: 320, height: 568, color: 'light' },
  { name: 'móvil moderno', width: 390, height: 844, color: 'dark' },
  { name: 'móvil horizontal', width: 667, height: 375, color: 'dark' },
  { name: 'tableta vertical', width: 768, height: 1024, color: 'light' },
  { name: 'tableta horizontal', width: 1024, height: 768, color: 'dark' },
  { name: 'escritorio', width: 1920, height: 1080, color: 'light' },
] as const;

for (const profile of profiles) {
  test('matriz adaptable: ' + profile.name, async ({ page }, info) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: profile.width, height: profile.height });
    await page.emulateMedia({ colorScheme: profile.color, reducedMotion: 'reduce' });
    async function check(name: string) {
      await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', profile.color);
      if (name === 'novedades') {
        // El historial editorial añade contenido de forma asíncrona; medir el estado final.
        await expect(page.locator('.news-page')).not.toHaveAttribute('data-news-state', 'loading', { timeout: 30_000 });
      }
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => page.evaluate(() => {
        const nav = document.querySelector<HTMLElement>('.primary-nav')!;
        return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--primary-nav-height')) - nav.getBoundingClientRect().height;
      }), { message: name + ': reserva sincronizada' }).toBeCloseTo(0, 0);
      const geometry = await page.evaluate(() => {
        const nav = document.querySelector('.primary-nav')!.getBoundingClientRect();
        const header = document.querySelector('.site-header')!.getBoundingClientRect();
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          viewport: window.innerHeight,
          headerTop: header.top,
          headerBottom: header.bottom,
          navTop: nav.top,
          navBottom: nav.bottom,
          targets: [...document.querySelectorAll('.primary-nav-link,.header-controls button')].map(e => {
            const b = e.getBoundingClientRect();
            return Math.min(b.width, b.height);
          }),
        };
      });
      expect(geometry.overflow, name + ': desbordamiento de página').toBeLessThanOrEqual(1);
      expect(geometry.headerTop, name).toBeGreaterThanOrEqual(-1);
      expect(geometry.navBottom, name).toBeCloseTo(geometry.viewport, 0);
      expect(geometry.navTop - geometry.headerBottom, name + ': espacio útil').toBeGreaterThan(100);
      expect(Math.min(...geometry.targets), name + ': blancos táctiles').toBeGreaterThanOrEqual(43.5);
      // Repite el desplazamiento si una carga tardía cambia la altura, sin relajar la aserción.
      await expect.poll(() => page.evaluate(() => {
        window.scrollTo(0, document.documentElement.scrollHeight);
        return document.querySelector('.site-footer')!.getBoundingClientRect().bottom - document.querySelector('.primary-nav')!.getBoundingClientRect().top;
      }), { message: name + ': pie visible' }).toBeLessThanOrEqual(1);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: info.outputPath(name + '.png') });
    }

    await page.goto('./');
    await expect(page.locator('.vote-card').first()).toBeVisible();
    const detail = await page.locator('.vote-card h2 a').first().getAttribute('href');
    expect(detail).toBeTruthy();
    await check('portada');
    await page.getByText('Más filtros', { exact: true }).click();
    const filters = page.locator('.vote-more-filters');
    await expect(filters.locator('select[name="legislature"]')).toHaveCount(0);
    await expect(filters.locator('.vote-refine-grid select')).toHaveCount(3);
    await expect(filters.locator('select[name="group"], input[type="checkbox"]')).toHaveCount(0);
    const result = filters.getByLabel('Resultado', {exact:true});
    const legal = filters.getByLabel('Situación jurídica', {exact:true});
    await expect(legal).toBeVisible();
    const resultBox = (await result.boundingBox())!;
    const legalBox = (await legal.boundingBox())!;
    const gridBox = (await filters.locator('.vote-refine-grid').boundingBox())!;
    expect(legalBox.width).toBeCloseTo(gridBox.width,0);
    expect(legalBox.x + legalBox.width).toBeLessThanOrEqual(profile.width);
    expect(legalBox.y).toBeGreaterThan(resultBox.y);
    const year = filters.getByRole('combobox', {name:'Año de votación',exact:true});
    await expect(year).toBeVisible();
    const yearBox = (await year.boundingBox({timeout:5000}))!;
    if(profile.width >= 576) {
      expect(yearBox.width).toBeCloseTo(resultBox.width,0);
      expect(yearBox.y).toBeCloseTo(resultBox.y,0);
    } else expect(resultBox.y).toBeGreaterThan(yearBox.y);
    await check('filtros');
    await page.getByRole('button', { name: 'Más opciones' }).click();
    const menu = page.locator('#header-menu-dialog');
    await expect(menu).toBeVisible();
    await menu.getByText('Estado de actualización', { exact: true }).click();
    const bounds = await menu.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(0);
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(profile.height + 1);
    await menu.getByRole('button', { name: 'Cerrar opciones' }).click();
    await page.getByRole('button', { name: 'Buscar en el Observatorio' }).click();
    await expect(page.locator('#header-search-dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar buscador' }).click();

    await page.goto('./' + detail);
    await check('ficha');
    await expect(page.locator('.vote-result > .congress-groups')).toBeVisible();
    await page.locator('.vote-more > summary').click();
    await check('ficha-desplegada');

    await page.goto('./#/comparador');
    await page.getByText('Elegir grupos',{exact:true}).click();
    await expect(page.locator('.comparison-options input').first()).toBeVisible();
    await page.locator('.comparison-options input').nth(0).check();
    await page.locator('.comparison-options input').nth(1).check();
    await page.getByRole('button',{name:'Ver votaciones',exact:true}).click();
    await page.evaluate(()=>window.scrollTo(0,0));
    await expect(page.locator(profile.width <= 600 ? '.comparison-mobile-list' : '.comparison-table-scroll')).toBeVisible();
    await check('comparador');
    for (const [path, name] of [
      ['novedades', 'novedades'], ['seguimiento', 'mi-observatorio'], ['avisos', 'avisos'],
      ['acerca', 'acerca'], ['metodologia', 'metodologia'], ['fuentes', 'fuentes'],
    ]) {
      await page.goto('./#/' + path);
      await check(name!);
    }
  });
}

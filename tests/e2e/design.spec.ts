import { expect, test } from './fixtures';

const detail = '#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49';

test('móvil permite usar teclado, abrir una votación y mantener el tema', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Votaciones del Congreso' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const toggle = page.getByRole('button', { name: 'Modo oscuro' });
  await page.getByText('Más filtros', { exact: true }).click();
  const search = page.getByRole('searchbox');
  for (const control of [toggle, search]) {
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await search.fill('articulo 49');
  const vote = page.getByRole('link', { name: 'Reforma del artículo 49 de la Constitución' });
  await vote.focus();
  expect(await vote.evaluate((element) => getComputedStyle(element).outlineWidth)).toBe('3px');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Resultado de la votación' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await toggle.click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

function contrast(first: string, second: string) {
  function luminance(hex: string) {
    // Vite can minify #ffffff to #fff; normalize both CSS hex formats.
    const raw = hex.trim();
    if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) throw new Error('Color hexadecimal no reconocido: ' + raw);
    const digits = raw.slice(1);
    const expanded = digits.length === 3 ? [...digits].map(digit => digit + digit).join('') : digits;
    const channels = expanded.match(/.{2}/g)!.map(pair => Number.parseInt(pair, 16) / 255);
    const [red = 0, green = 0, blue = 0] = channels.map((value) =>
      value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4,
    );
    return .2126 * red + .7152 * green + .0722 * blue;
  }
  const ratios = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return ((ratios[0] ?? 0) + .05) / ((ratios[1] ?? 0) + .05);
}

test('normaliza el hexadecimal abreviado de CSS al medir contraste', () => {
  expect(contrast('#fff', '#000')).toBe(21);
  expect(contrast('#fff', '#202e4c')).toBeCloseTo(contrast('#ffffff', '#202e4c'), 10);
  expect(contrast('#fff', '#202e4c')).toBeGreaterThan(4.5);
  expect(() => contrast('no disponible', '#000')).toThrow('Color hexadecimal no reconocido');
});

test('contrasta los pares de texto, botones y foco de ambos temas', async ({ page }) => {
  await page.goto('./');
  const theme = page.getByRole('button', { name: 'Modo oscuro' });
  const pairs = [
    ['ink', 'canvas', 4.5], ['muted', 'canvas', 4.5], ['accent', 'canvas', 4.5],
    ['muted', 'paper', 4.5], ['accent', 'accent-wash', 4.5], ['action-ink', 'action', 4.5],
    ['register-muted', 'register', 4.5], ['register-ink', 'register', 4.5],
    ['register-bar', 'register-track', 3], ['control-line', 'paper', 3], ['focus', 'paper', 3],
    ['vote-indigo', 'vote-panel', 4.5], ['vote-for', 'vote-for-bg', 4.5],
    ['vote-for-chart', 'paper', 3], ['vote-against-chart', 'paper', 3], ['vote-abstain-chart', 'paper', 3],
    ['vote-against', 'vote-against-bg', 4.5], ['vote-abstain', 'vote-abstain-bg', 4.5],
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
    { path: '', name: 'votos-desktop', width: 1440, height: 950, dark: false },
    { path: '#/parlamento?year=2024', name: 'votos-tableta', width: 800, height: 1000, dark: false },
    { path: '', name: 'votos-movil', width: 390, height: 844, dark: false },
    { path: detail, name: 'ficha-movil', width: 360, height: 844, dark: false },
    { path: detail, name: 'ficha-movil-estrecho', width: 320, height: 780, dark: true },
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
    const brand = header.getByRole('link', { name: 'Observatorio del Congreso', exact: true });
    const footerBrand = page.getByRole('contentinfo').getByRole('link', { name: 'Observatorio del Congreso', exact: true });
    const controls = header.locator('.header-controls');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const navigations = await page.evaluate(() => performance.timeOrigin);

    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      await expect(brand).toHaveAccessibleName('Observatorio del Congreso');
      for (const link of [brand, footerBrand]) {
        const image = link.locator('img:visible');
        await expect(image).toHaveCount(1);
        await expect(image).toHaveAttribute('src', new RegExp(`/brand/logo-${colorScheme}\\.svg$`));
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(96);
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
    await expect(page.locator('#brand-favicon')).toHaveAttribute('href', /\/brand\/favicon\.svg$/);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(navigations);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
}


test('mantiene legibles los títulos largos y el resultado en móvil y escritorio', async ({ page }, info) => {
  await page.goto('./#/parlamento');
  await expect(page.locator('.vote-card').first()).toBeVisible();
  const link = await page.locator('.vote-card h2 a').evaluateAll(nodes =>
    [...nodes].sort((a, b) => (b.textContent?.length ?? 0) - (a.textContent?.length ?? 0))[0]?.getAttribute('href'));
  expect(link).toBeTruthy();
  await page.goto('./' + link);
  const title = page.locator('.vote-hero h1');
  await expect(title).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
      const measured = await title.evaluate(node => ({ size: parseFloat(getComputedStyle(node).fontSize), line: parseFloat(getComputedStyle(node).lineHeight), width: document.documentElement.scrollWidth }));
      expect(measured.width).toBe(width);
      expect(measured.size).toBeLessThanOrEqual(width <= 768 ? 26 : 36);
      expect(measured.line / measured.size).toBeGreaterThanOrEqual(1.2);
      await expect(page.getByRole('heading', { name: 'Resultado de la votación', exact: true })).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      await page.screenshot({ path: info.outputPath('ficha-larga-' + width + '-' + colorScheme + '.png'), fullPage: true, animations: 'disabled' });
    }
  }
  // Comprueba texto al 200 % con espacio equivalente a 320 px a escala normal.
  // CSSOM permite cambiar la propiedad sin introducir estilos inline bloqueados por CSP.
  await page.setViewportSize({ width: 640, height: 900 });
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  await expect(title).toBeVisible();
  const enlarged = await title.evaluate(node => ({ size: parseFloat(getComputedStyle(node).fontSize),
    rootSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
    width: document.documentElement.scrollWidth, clipped: node.scrollHeight > node.clientHeight + 1 }));
  expect(enlarged.rootSize).toBe(32);
  expect(enlarged.size).toBeGreaterThanOrEqual(44);
  const overflowing = await page.evaluate(() => [...document.querySelectorAll('body *')].filter(el => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.right > innerWidth + 1;
  }).slice(0, 12).map(el => el.tagName + '.' + el.className + ': ' + Math.round(el.getBoundingClientRect().right)));
  expect(enlarged.width, overflowing.join(', ')).toBe(640);
  expect(enlarged.clipped).toBe(false);
});

test('la portada editorial conserva el título semántico, los recuentos reales y el contraste en ambos temas', async ({page}, info) => {
  await page.goto('./');
  const hero = page.locator('.vote-home-hero');
  const heading = hero.getByRole('heading', {name:'Votaciones del Congreso', exact:true, level:1});
  await expect(heading).toBeVisible();
  await expect(hero.getByText('Lo que votan. Lo que te afecta.', {exact:true})).toBeVisible();
  await expect(hero.locator('svg')).toHaveAttribute('aria-hidden','true');
  await expect(hero.locator('.vote-home-coverage')).toHaveCount(0);
  await expect(hero.getByText('Última consulta automática', { exact: false })).toHaveCount(0);
  await expect(hero.locator('.vote-home-metrics dd').nth(1)).toHaveText('2020');
  const count = hero.locator('.vote-home-metrics dd').first();
  const actualCount = page.locator('.documentary-coverage dt').filter({hasText:'Votaciones disponibles en la web'}).locator('..').locator('dd');
  await expect(actualCount).toHaveText(/^[0-9.,]+$/);
  await expect(count).toHaveText((await actualCount.textContent())!);
  const pairs = ['ink','accent','muted'].flatMap(foreground => ['bg','end'].map(background => [foreground,background] as const));
  for (const width of [320,390,800,1440]) {
    await page.setViewportSize({width,height:844});
    for (const colorScheme of ['light','dark'] as const) {
      await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
      await expect(page.locator('html')).toHaveAttribute('data-theme',colorScheme);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const variables = await page.evaluate(() => {
        const styles = getComputedStyle(document.documentElement);
        return Object.fromEntries(['ink','accent','muted','bg','end'].map(key => [key,styles.getPropertyValue('--home-hero-'+key)]));
      });
      for(const [foreground,background] of pairs) expect(contrast(variables[foreground]!,variables[background]!), colorScheme+' '+foreground+' / '+background).toBeGreaterThanOrEqual(4.5);
      const measured = await hero.evaluate(element => ({
        width:document.documentElement.scrollWidth,
        clipped:element.scrollWidth>element.clientWidth+1,
        height:element.getBoundingClientRect().height,
        tagline:parseFloat(getComputedStyle(element.querySelector('.vote-tagline')!).fontSize),
        heading:parseFloat(getComputedStyle(element.querySelector('h1')!).fontSize),
      }));
      expect(measured.width).toBe(width);
      expect(measured.clipped).toBe(false);
      expect(measured.tagline).toBeGreaterThan(measured.heading);
      if(width<=390) expect(measured.height).toBeLessThan(400);
      await hero.screenshot({path:info.outputPath('portada-editorial-'+width+'-'+colorScheme+'.png'),animations:'disabled'});
    }
  }
  const baseline = await count.textContent();
  await page.goto('./#/parlamento?year=2024');
  await expect(count).toHaveText(baseline!);
  await expect(page.getByRole('combobox',{name:'Año de votación'})).toHaveValue('2024');
});


test('cobertura documental queda entre el encabezado y los filtros', async ({ page }) => {
  for (const [width, colorScheme] of [[320, 'dark'], [390, 'light'], [1440, 'light'], [1440, 'dark']] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('./?layout=' + colorScheme);
    const explorer = page.locator('.vote-search');
    const coverage = page.locator('.documentary-coverage');
    await expect(explorer).toBeVisible();
    await expect(coverage).toBeVisible();
    await expect(coverage).toHaveJSProperty('open', false);
    await expect(coverage).toHaveCount(1);
    const order = await coverage.evaluate(element => {
      return element.previousElementSibling?.matches('header[data-section-hero="votes"]') &&
        element.nextElementSibling?.matches('.vote-search');
    });
    expect(order).toBe(true);
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
    await expect(coverage).toHaveCSS('border-top-width', '0px');
    await expect(coverage).toHaveCSS('padding-top', '0px');
    await expect(coverage.locator(':scope > summary')).toHaveCSS('border-top-width', '1px');
    const layout = await coverage.evaluate(element => {
      const blocks = [
        element.previousElementSibling!, element, element.nextElementSibling!,
        document.querySelector('.vote-results-jump')!, document.querySelector('.vote-list-heading')!,
        document.querySelector('.vote-list')!,
      ].map(node => node.getBoundingClientRect());
      return {
        aligned: blocks.every(box => Math.abs(box.left - blocks[0]!.left) <= 1 && Math.abs(box.right - blocks[0]!.right) <= 1),
        gaps: blocks.slice(1).map((box, index) => box.top - blocks[index]!.bottom),
      };
    });
    expect(layout.aligned).toBe(true);
    for (const gap of layout.gaps.slice(0, 4)) expect(gap).toBeCloseTo(layout.gaps[0]!, 0);
    expect(layout.gaps[4]).toBeGreaterThan(0);
    expect(layout.gaps[4]).toBeLessThan(layout.gaps[0]!);
    await coverage.locator(':scope > summary').click();
    await expect(coverage).toHaveJSProperty('open', true);
    await expect(coverage.getByText('Votaciones disponibles en la web', { exact: true })).toBeVisible();
    await expect(coverage.getByText('Última votación incluida', { exact: true })).toBeVisible();
    await expect(coverage.getByText('Última consulta automática del Congreso', { exact: true })).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await coverage.locator(':scope > summary').click();
    await expect(coverage).toHaveJSProperty('open', false);
    await expect(explorer.getByRole('group', { name: 'Accesos rápidos', exact: true })).toBeHidden();
    await expect(explorer.locator('.topic-picker > summary')).toBeVisible();
  }
});


test('el botón bajo los filtros lleva a las fichas sin cambiar la búsqueda', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const [theme, reducedMotion] of [['light', 'reduce'], ['dark', 'no-preference']] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion });
    await page.goto('./?test-theme=' + theme + '#/parlamento?q=121%2F000058&year=2025');
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    const jump = page.getByRole('button', { name: 'Ver fichas de votación' });
    const results = page.locator('#vote-results-count');
    await expect(jump).toBeVisible();
    await expect(jump).toHaveAttribute('aria-controls', 'vote-results-count');
    await expect(jump.locator('svg')).toHaveCount(1);
    expect(await jump.evaluate(element => element.previousElementSibling?.matches('.vote-search'))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const before = page.url();
    await jump.focus();
    await page.keyboard.press('Enter');
    await expect(results).toBeFocused();
    await expect(results).toHaveText('1 resultado');
    await expect.poll(() => results.evaluate(element => {
      const header = document.querySelector('.site-header')!.getBoundingClientRect();
      const bottom = document.querySelector('.primary-nav')!.getBoundingClientRect().top;
      const target = element.getBoundingClientRect();
      return target.top >= header.bottom - 1 && target.bottom <= bottom + 1;
    })).toBe(true);
    await expect(page).toHaveURL(before);
    await page.getByRole('searchbox').fill('sin coincidencias comprobables');
    await expect(results).toHaveText('0 resultados');
    await expect(jump).toHaveCount(0);
    await page.getByRole('link', { name: 'Borrar filtros', exact: true }).click();
    await expect(results).toHaveText('Votaciones');
    await expect(jump).toBeVisible();
    await expect(page.locator('.vote-home-metrics dd').first()).toHaveText(/^[1-9][0-9.]*$/);
    await jump.focus();
    await page.keyboard.press('Enter');
    await expect(results).toBeFocused();
  }
});

test('títulos y accesos documentales tienen estilo editorial sin perder navegación ni foco', async ({ page }) => {
  for (const [width, colorScheme] of [[320, 'light'], [390, 'dark'], [1440, 'light']] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('./');
    const cardLink = page.locator('.vote-card h2 a').first();
    await expect(cardLink).toBeVisible();
    await expect(cardLink).toHaveCSS('text-decoration-line', 'none');
    expect(await cardLink.evaluate(node => getComputedStyle(node, '::after').content)).not.toBe('none');
    const href = await cardLink.getAttribute('href');
    await cardLink.focus();
    await expect(cardLink).toHaveCSS('outline-width', '3px');
    await page.keyboard.press('Enter');
    await expect(page.locator('.vote-detail h1')).toBeVisible();
    expect(new URL(page.url()).hash).toBe(href);
    await page.goto('./' + detail);
    const sources = page.locator('.vote-brief-sources .vote-document-link');
    await expect(sources.first()).toBeVisible();
    for (const link of await sources.all()) {
      await expect(link).toHaveCSS('text-decoration-line', 'none');
      await expect(link.locator('svg[aria-hidden="true"]')).toHaveCount(2);
      await expect(link).toHaveAttribute('href', /^https:\/\//);
      await expect(link.locator('span')).toHaveCSS('text-decoration-line', 'none');
      await link.focus();
      await expect(link).toHaveCSS('outline-width', '3px');
    }
    await page.locator('.vote-more > summary').click();
    for (const link of await page.locator('.vote-documentation .vote-document-link').all()) {
      await expect(link).toHaveCSS('text-decoration-line', 'none');
      await expect(link.locator('span')).toHaveCSS('text-decoration-line', 'none');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('las cuatro secciones comparten la cabecera de Votaciones en móvil y escritorio', async ({page}) => {
  const routes = [
    ['parlamento','Votaciones del Congreso','votes'],
    ['novedades','Novedades','news'],
    ['comparador','Cómo votan los grupos','compare'],
    ['seguimiento','Mi espacio','personal'],
  ] as const;
  for (const [width,colorScheme] of [[320,'light'],[390,'dark'],[1280,'light']] as const) {
    await page.setViewportSize({width,height:844});
    await page.emulateMedia({colorScheme,reducedMotion:'reduce'});
    let baseline: Record<string,string> | undefined;
    for (const [route,name,variant] of routes) {
      await page.goto('./#/'+route);
      const hero=page.locator('.section-hero');
      await expect(hero).toHaveCount(1);
      await expect(hero).toHaveAttribute('data-section-hero',variant);
      await expect(hero.getByRole('heading',{name,level:1,exact:true})).toBeVisible();
      await expect(hero.locator('.vote-home-art')).toHaveAttribute('aria-hidden','true');
      if (variant === 'votes') await expect(hero.locator('.vote-home-coverage')).toHaveCount(0);
      else await expect(hero.locator('.vote-home-coverage')).not.toBeEmpty();
      const visual=await hero.evaluate(el=>{
        const styles=getComputedStyle(el), title=getComputedStyle(el.querySelector('h1')!);
        return { appearance:{background:styles.backgroundImage, padding:styles.padding, radius:styles.borderRadius,
          family:title.fontFamily, size:title.fontSize, artWidth:getComputedStyle(el.querySelector('svg')!).width},
          width:document.documentElement.scrollWidth, clipped:el.scrollWidth>el.clientWidth+1, height:el.getBoundingClientRect().height };
      });
      if (!baseline) baseline=visual.appearance;
      expect(visual.appearance).toEqual(baseline);
      expect(visual.width).toBe(width);
      expect(visual.clipped).toBe(false);
      if (width <= 390) expect(visual.height).toBeLessThan(400);
    }
  }
});

test('la paleta clara refuerza texto secundario, controles y barras sin cambiar la paleta oscura', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const dark = {
    canvas: '#171f22', paper: '#222c2d', ink: '#eef4ed', muted: '#b6c4bd',
    line: '#435550', 'control-line': '#82988c', accent: '#a9dbc4',
    'accent-wash': '#2b413a', focus: '#c1eaa8', 'vote-panel': '#253557',
    'home-hero-bg': '#202e4c', 'home-hero-end': '#283c61', 'home-hero-muted': '#d2ddf4',
    'home-hero-line': '#6179a7', 'vote-for-chart': '#86bff8',
    'vote-against-chart': '#e48361', 'vote-abstain-chart': '#b1bcc9',
  } as const;
  const tokens = () => page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(names.map(name => {
      const color = style.getPropertyValue('--' + name).trim();
      return [name, /^#[\da-f]{3}$/i.test(color) ? '#' + [...color.slice(1)].map(part => part.repeat(2)).join('') : color];
    }));
  }, Object.keys(dark));
  const light = await tokens();
  expect(light.canvas).toBe('#edf1f5');
  expect(light.paper).toBe('#fbfcfe');
  expect(contrast(light.muted!, light.canvas!)).toBeGreaterThan(7.5);
  expect(contrast(light['control-line']!, light.paper!)).toBeGreaterThan(5);
  expect(contrast(light['vote-abstain-chart']!, light.paper!)).toBeGreaterThan(5.5);
  const selected = page.locator('.primary-nav-link[aria-current]');
  await expect(selected).not.toHaveCSS('box-shadow', 'none');
  await page.getByRole('button', { name: 'Modo oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(await tokens()).toEqual(dark);
  await expect(selected).toHaveCSS('box-shadow', 'none');
});

test('los accesos rápidos y todos los temas caben con letra al 200 % en ambos temas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('./?tema=' + colorScheme + '#/parlamento?year=2026&topic=instituciones');
    const picker = page.getByRole('group', { name: 'Accesos rápidos', exact: true });
    const topic = page.locator('.topic-picker');
    const current = topic.locator('[data-topic-current]');
    await expect(topic.locator('summary > .topic-picker-kicker')).toHaveText('Explora por temas');
    await expect(current).toHaveAttribute('data-topic-current', 'instituciones');
    await expect(picker).toBeHidden();
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
    await expect(page.locator('html')).toHaveAttribute('data-theme', colorScheme);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await topic.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(topic).toHaveJSProperty('open', true);
    await expect(picker.getByRole('button')).toHaveCount(9);
    await expect(picker.locator('button svg')).toHaveCount(9);
    await expect(topic.getByRole('group', {name:'Resto de temas', exact:true}).getByRole('button')).toHaveCount(19);
    const dimensions = await picker.getByRole('button').evaluateAll(buttons => buttons.map(button => ({
      width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height,
      clipped: button.scrollWidth > button.clientWidth + 1,
    })));
    expect(dimensions.every(box => box.width >= 44 && box.height >= 44 && !box.clipped)).toBe(true);
    await expect(topic.locator('button[data-topic="instituciones"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(topic.locator('button[data-topic] svg')).toHaveCount(28);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await topic.locator('button[data-topic="vivienda"]').focus();
    await page.keyboard.press('Enter');
    await expect(topic).toHaveJSProperty('open', false);
    await expect(topic.locator('summary')).toBeFocused();
    await expect(picker).toBeHidden();
    await expect(current).toHaveAttribute('data-topic-current', 'vivienda');
    await expect(page).toHaveURL(/year=2026/);
    await page.keyboard.press('Enter');
    await expect(picker.locator('[data-topic="vivienda"]')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Quitar tema', exact: true }).click();
    await expect(current).toHaveAttribute('data-topic-current', '');
    await expect(page).toHaveURL(/year=2026/);
  }
});

test('los paneles de filtros e información comparten indicador y señal de apertura', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const panels = [
    ['#/parlamento', '.documentary-coverage'],
    ['#/novedades', '.news-filter-panel'],
    ['#/comparador', '.comparison-control'],
    ['#/seguimiento', '.personal-data'],
    [detail, '.vote-more'],
  ] as const;
  for (const [path, selector] of panels) {
    await page.goto('./' + path);
    const panel = page.locator(selector).first();
    const summary = panel.locator(':scope > summary');
    await expect(summary).toBeVisible();
    await expect(panel).toHaveJSProperty('open', false);
    const closed = await summary.evaluate(element => ({
      arrow: getComputedStyle(element,'::after').transform,
      bg: getComputedStyle(element).backgroundColor,
    }));
    expect(closed.arrow).not.toBe('none');
    await summary.click();
    await expect(panel).toHaveJSProperty('open', true);
    const open = await summary.evaluate(element => ({
      arrow: getComputedStyle(element,'::after').transform,
      bg: getComputedStyle(element).backgroundColor,
    }));
    expect(open.arrow).not.toBe(closed.arrow);
    expect(open.bg).not.toBe(closed.bg);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  }
});

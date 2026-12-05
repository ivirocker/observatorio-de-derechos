import { expect, test } from './fixtures';

test('la búsqueda global abre el catálogo desde cualquier sección y conserva el criterio en la URL', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/comparador');
  await expect(page.getByRole('heading',{name:'Cómo vota cada partido'})).toBeVisible();
  const search = page.getByRole('button',{name:'Buscar en el Observatorio'});
  await search.click();
  const dialog = page.getByRole('dialog',{name:'Buscar votaciones'});
  const input = dialog.getByRole('searchbox',{name:'Asunto, ley o expediente'});
  await expect(input).toBeFocused();
  await input.fill('artículo 49');
  await dialog.getByRole('button',{name:'Buscar',exact:true}).click();
  await expect(page).toHaveURL(/#\/parlamento\?q=art/);
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Votaciones del Congreso',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'Reforma del artículo 49 de la Constitución',exact:true})).toBeVisible();
  await expect(page.getByRole('searchbox',{name:'Asunto o expediente'})).toHaveValue('artículo 49');
  await search.click();
  await expect(input).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(search).toBeFocused();
});

test('la autoría y las páginas de información son accesibles desde el menú y el pie', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.goto('./');
  await expect(page.getByRole('heading',{name:'Votaciones del Congreso',exact:true})).toBeVisible();
  const more = page.getByRole('button',{name:'Más opciones'});
  await more.click();
  const menu = page.getByRole('dialog',{name:'Observatorio del Congreso'});
  await expect(menu).toBeVisible();
  await menu.getByRole('link',{name:'Acerca del Observatorio'}).click();
  await expect(page.getByRole('heading',{name:'Acerca del Observatorio',exact:true,level:1})).toBeVisible();
  await expect(page.getByRole('main')).toContainText('Iván López Matesanz');
  await expect(page.getByRole('main')).toContainText('Menos ruido. Más información. Más criterio propio.');
  await expect(page.getByRole('main')).toContainText('exceso de ruido, confrontación y desinformación');
  await expect(page.getByRole('contentinfo').getByRole('link',{name:/Una iniciativa de Iván López Matesanz/})).toHaveAttribute('href','#/acerca');
  await more.click();
  await menu.getByRole('link',{name:'Metodología y criterios'}).click();
  await expect(page.getByRole('heading',{name:'Metodología y criterios',exact:true,level:1})).toBeVisible();
  await expect(page.getByRole('main')).toContainText('La cobertura es parcial');
  await more.click();
  await menu.getByRole('link',{name:'Fuentes y fiabilidad'}).click();
  await expect(page.getByRole('heading',{name:'Fuentes y fiabilidad',exact:true,level:1})).toBeVisible();
  await expect(page.getByRole('link',{name:'Congreso de los Diputados',exact:true})).toHaveAttribute('href','https://www.congreso.es/es/opendata/votaciones');
  await expect(page.getByRole('link',{name:'Boletín Oficial del Estado (BOE)',exact:true})).toHaveAttribute('href','https://www.boe.es/buscar/legislacion.php');
  await expect(page.getByRole('main').locator('.update-details dl > div')).toHaveCount(3);
  await expect(page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('contentinfo').getByRole('link',{name:/Una iniciativa de Iván López Matesanz/}).click();
  await expect(page.getByRole('heading',{name:'Acerca del Observatorio',exact:true,level:1})).toBeVisible();
});

test('el menú permite tres apariencias, consulta documental, compartir e instalación compatible', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('No disponible');}}});
  });
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('./');
  await expect(page.getByRole('heading',{name:'Votaciones del Congreso',exact:true})).toBeVisible();
  const more = page.getByRole('button',{name:'Más opciones'});
  await more.click();
  const menu = page.getByRole('dialog',{name:'Observatorio del Congreso'});
  await expect(menu.getByRole('radio',{name:'Automático'})).toBeChecked();
  await menu.getByRole('radio',{name:'Oscuro',exact:true}).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await menu.getByRole('radio',{name:'Claro',exact:true}).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await menu.getByRole('radio',{name:'Automático'}).check();
  await page.emulateMedia({colorScheme:'dark'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('observatorio-theme'))).toBeNull();
  await menu.getByText('Estado de actualización',{exact:true}).click();
  await expect(menu.locator('.update-details dl > div')).toHaveCount(3);
  await expect(menu.locator('.update-details')).toContainText('Las tres fechas son independientes');
  await menu.getByRole('button',{name:'Compartir aplicación'}).click();
  await expect(menu.getByRole('textbox',{name:'Enlace para compartir'})).toHaveValue(/\/observatorio-de-derechos\/$/);
  await menu.getByRole('button',{name:'Instalar aplicación'}).click();
  await expect(menu.getByText(/Añadir a pantalla de inicio/)).toBeVisible();
  await menu.getByRole('button',{name:'Cerrar opciones'}).click();
  await expect(more).toBeFocused();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.emulateMedia({colorScheme:'light'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('la cabecera conserva los tres controles táctiles y el progreso solo en fichas', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.goto('./#/parlamento/votaciones/voto-congreso-2024-01-18-articulo-49');
  await expect(page.getByRole('heading',{level:1})).toBeVisible();
  const header = page.getByRole('banner');
  for(const name of ['Buscar en el Observatorio','Modo oscuro','Más opciones']){
    const rect = await header.getByRole('button',{name,exact:true}).boundingBox();
    expect(rect!.width).toBeGreaterThanOrEqual(44);
    expect(rect!.height).toBeGreaterThanOrEqual(44);
  }
  const bar = header.locator('.header-reading-progress');
  await expect(bar).toHaveAttribute('aria-hidden','true');
  await expect.poll(()=>bar.evaluate((element:HTMLProgressElement)=>element.value)).toBeLessThan(.05);
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  await expect.poll(()=>bar.evaluate((element:HTMLProgressElement)=>element.value)).toBeGreaterThan(.9);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Votaciones',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Votaciones del Congreso',exact:true})).toBeVisible();
  await expect(bar).toHaveCount(0);
});


test('el icono de apariencia identifica el modo activo y no el modo de destino', async ({page}) => {
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('./');
  const button = page.getByRole('button',{name:'Modo oscuro',exact:true});
  const icon = button.locator('svg');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(icon).toHaveAttribute('data-theme-icon','sun');
  await expect(icon.locator('circle')).toHaveCount(1);
  await expect(button).toHaveAttribute('aria-pressed','false');
  await expect(button).toHaveAttribute('title','Modo claro activo · Cambiar a modo oscuro');
  await page.emulateMedia({colorScheme:'dark'});
  await expect(icon).toHaveAttribute('data-theme-icon','moon');
  await expect(icon.locator('circle')).toHaveCount(0);
  await expect(button).toHaveAttribute('aria-pressed','true');
  await expect(button).toHaveAttribute('title','Modo oscuro activo · Cambiar a modo claro');
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(icon).toHaveAttribute('data-theme-icon','sun');
  await page.reload();
  await expect(icon).toHaveAttribute('data-theme-icon','sun');
  await button.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(icon).toHaveAttribute('data-theme-icon','moon');
});

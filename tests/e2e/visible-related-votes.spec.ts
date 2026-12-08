import { expect,test } from './fixtures';

test('muestra relaciones de contexto a la vista, mantiene el enlace de retorno y excluye coincidencias de expediente',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto('./#/parlamento/votaciones/congreso-xv-89-1?volver=%23%2Fparlamento%3Fyear%3D2025');
  const related=page.getByRole('region',{name:'Votaciones relacionadas'});
  await expect(page.locator('.vote-more')).toHaveJSProperty('open',false);
  await expect(related).toBeVisible();
  expect(await related.evaluate(el=>!el.closest('details')&&
    el.previousElementSibling?.classList.contains('vote-result')&&el.nextElementSibling?.classList.contains('vote-more'))).toBe(true);
  await expect(related.getByRole('link')).toHaveCount(1);
  const next=related.getByRole('link',{name:/Votación del segundo decreto/});
  await next.focus();
  await page.keyboard.press('Enter');
  await expect(related.getByRole('link',{name:/Votación del primer decreto/})).toBeVisible();
  await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('link',{name:'Votaciones',exact:true}).click();
  await expect(page).toHaveURL(/#\/parlamento\?year=2025$/);
  for(const id of ['congreso-14-20230518-s262-v1','congreso-14-20220203-s149-v2','congreso-xiv-196-2']){
    await page.goto('./#/parlamento/votaciones/'+id);
    await expect(page.locator('.vote-detail h1')).toBeVisible();
    await expect(related).toHaveCount(0);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('explica las relaciones nuevas sin repetir documentos dentro de Ver detalles',async({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-14-20230124-s230-v1');
  const related=page.getByRole('region',{name:'Votaciones relacionadas'});
  await expect(related.getByRole('link')).toHaveCount(3);
  await expect(related).toContainText('La Palma');
  await expect(related).toContainText('desahucios');
  await expect(related).toContainText('ingreso mínimo vital');
  await page.locator('.vote-more > summary').click();
  const document=page.getByRole('region',{name:'Fuentes oficiales'});
  const more=document.getByText(/Más documentos oficiales/);
  if(await more.count()) await more.click();
  const links=await document.locator('a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
  expect(new Set(links).size).toBe(links.length);
  const important=await page.locator('.vote-brief-sources a').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('href')));
  expect(links.some(link=>important.includes(link))).toBe(false);
  await expect(page.locator('.vote-more .vote-related-context')).toHaveCount(0);
});

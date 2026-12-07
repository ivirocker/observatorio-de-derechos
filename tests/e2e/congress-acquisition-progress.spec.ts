import {expect,test} from './fixtures';

test('en móvil separa el avance de la cola y la cobertura editorial sin desbordar la página',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  let boeRequests=0;
  page.on('request',request=>{if(request.url().includes('/data/boe-review-coverage.json'))boeRequests++;});
  await page.goto('./#/novedades');
  await page.getByText('Actividad de Novedades',{exact:true}).click();
  await page.getByText('Actualización automática y cola de trabajo',{exact:true}).click();
  const queue=page.getByRole('region',{name:'Cola de adquisición del Congreso'});
  await expect(queue.getByText('Sesiones y votaciones recientes:',{exact:true})).toBeVisible();
  await expect(queue.getByRole('rowheader',{name:/Año en curso/})).toBeVisible();
  await expect(queue.getByRole('rowheader',{name:/Histórico/})).toBeVisible();
  await expect(queue.getByText(/con error \(de ellos, \d+ aplazados\)/).first()).toBeVisible();
  await expect(page.getByLabel('Año de cobertura')).toHaveCount(0);
  expect(boeRequests).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link',{name:'Ver fuentes y cobertura',exact:true}).click();
  await expect(page).toHaveURL(/#\/fuentes$/);
  await page.getByText('Cobertura y calidad de los datos',{exact:true}).click();
  await expect(page.getByText('Último intento de consulta del BOE',{exact:true})).toBeVisible();
  expect(boeRequests).toBe(1);
  const year=page.getByLabel('Año de cobertura');
  await year.selectOption('2021');
  await expect(page.getByLabel('Etapas de cobertura de 2021')).toContainText('fichas con resultado cotejado');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

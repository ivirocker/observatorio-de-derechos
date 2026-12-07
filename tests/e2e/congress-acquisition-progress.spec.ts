import {expect,test} from './fixtures';

test('en móvil separa el avance de la cola y la cobertura editorial sin desbordar la página',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto('./#/novedades');
  await page.getByText('Actividad, cobertura y calidad de los datos',{exact:true}).click();
  await page.getByText('Estado de las fuentes y actualizaciones',{exact:true}).click();
  const queue=page.getByRole('region',{name:'Cola de adquisición del Congreso'});
  await expect(queue.getByText('Sesiones y votaciones recientes:',{exact:true})).toBeVisible();
  await expect(queue.getByRole('rowheader',{name:/Año en curso/})).toBeVisible();
  await expect(queue.getByRole('rowheader',{name:/Histórico/})).toBeVisible();
  await expect(queue.getByText(/con error \(de ellos, \d+ aplazados\)/).first()).toBeVisible();
  const year=page.getByLabel('Año de cobertura');
  await year.selectOption('2021');
  await expect(page.getByLabel('Etapas de cobertura de 2021')).toContainText('fichas con resultado cotejado');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

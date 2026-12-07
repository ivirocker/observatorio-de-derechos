import { expect,test } from './fixtures';

test('distingue voto, publicación y comprobación documental en una ficha',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/parlamento/votaciones/congreso-14-20200211-s6-v10');
  await page.getByText('Ver detalles',{exact:true}).click();
  const check=page.getByRole('region',{name:'Comprobación de la ficha'});
  await check.getByText('Fechas y demás comprobaciones',{exact:true}).click();
  await expect(check.locator('time[datetime="2020-02-11"]')).toBeVisible();
  await expect(check.locator('time[datetime="2021-03-25"]')).toBeVisible();
  await expect(check.locator('time[datetime="2026-12-07"]').first()).toBeVisible();
  await expect(check.getByText('Actualización documentada de la ficha',{exact:true})).toBeVisible();
  await expect(check).toContainText('Complementario no disponible');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

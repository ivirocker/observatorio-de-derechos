import { expect, test } from './fixtures';

test('muestra caducidad posterior sin sustituir el resultado del voto', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/parlamento/votaciones/congreso-15-20260929-s201-v2');
  await expect(page.locator('.vote-hero .vote-outcome')).toHaveText('Tramitación iniciada');
  await expect(page.locator('[data-vote-effect]')).toContainText('caducó al disolverse');
  await page.getByText('Ver detalles',{exact:true}).click();
  const area=page.getByRole('region',{name:'Situación jurídica de la medida'});
  await expect(area.getByText('Propuesta caducada',{exact:true})).toBeVisible();
  await expect(area.getByText('6 de octubre de 2026',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

test('la situación jurídica filtrable no confunde una medida con el decreto completo', async ({page})=>{
  await page.goto('./#/parlamento?legal=scope-documented&q=alquiler');
  const card=page.locator('.vote-card').filter({hasText:'Real Decreto-ley 35/2020'});
  await expect(card).toContainText('Plazo de solicitud cerrado');
  await expect(card.locator('[data-vote-effect]')).toContainText('31 de enero de 2021');
  await expect(card).not.toContainText('Derogada');
});

import { expect, test } from './fixtures';

test('muestra caducidad posterior sin sustituir el resultado del voto', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/parlamento/votaciones/congreso-15-20260929-s201-v2');
  await expect(page.locator('.vote-hero .vote-outcome')).toHaveText('Tramitación iniciada');
  await expect(page.locator('[data-vote-effect]')).toContainText('caducó al disolverse');
  await page.getByText('Ver detalles',{exact:true}).click();
  const area=page.getByRole('region',{name:'Qué pasó después'});
  await expect(page.locator('.vote-brief-status')).toContainText('Propuesta caducada');
  await expect(area.getByText('Propuesta caducada',{exact:true})).toHaveCount(0);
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

test('distingue la toma en consideración de la entrada en vigor posterior', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/parlamento/votaciones/congreso-14-20200211-s6-v10');
  await expect(page.locator('.vote-hero .vote-outcome')).toHaveText('Tramitación iniciada');
  await expect(page.locator('[data-vote-effect]')).toContainText('25 de junio de 2021');
  await page.getByText('Ver detalles',{exact:true}).click();
  const area=page.getByRole('region',{name:'Qué pasó después'});
  await expect(page.locator('.vote-brief-status')).toContainText('Hito o medida documentados');
  await expect(area.getByText('Hito o medida documentados',{exact:true})).toHaveCount(0);
  await expect(area.getByText('Toma en consideración',{exact:false}).first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

test('el cese de la obligación de mascarilla no aparece como derogación del decreto', async ({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-14-20220201-s147-v3');
  await expect(page.locator('[data-vote-effect]')).toContainText('5 de julio de 2023');
  await page.getByText('Ver detalles',{exact:true}).click();
  const area=page.getByRole('region',{name:'Qué pasó después'});
  await expect(page.locator('.vote-brief-status')).toContainText('Obligación extraordinaria finalizada');
  await expect(area.getByText('Obligación extraordinaria finalizada',{exact:true})).toHaveCount(0);
  await expect(area.getByText('Derogada',{exact:true})).toHaveCount(0);
});

test('la ficha de jubilación no confunde el inicio del trámite con una reforma aprobada', async ({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-15-20260922-s199-v2');
  await expect(page.locator('.vote-hero .vote-outcome')).toHaveText('Tramitación iniciada');
  await expect(page.locator('[data-vote-effect]')).toContainText('no cambió las pensiones');
  await page.getByText('Ver detalles',{exact:true}).click();
  await expect(page.locator('.vote-brief-status')).toContainText('Propuesta caducada');
  await expect(page.getByRole('region',{name:'Qué pasó después'}).getByText('Propuesta caducada',{exact:true})).toHaveCount(0);
});

test('Formentera enlaza la convocatoria que aplicó la reforma', async ({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-15-20260210-s157-v1');
  await expect(page.locator('[data-vote-effect]')).toContainText('29 de noviembre de 2026');
  await page.getByText('Ver detalles',{exact:true}).click();
  await expect(page.locator('.vote-detail a[href*="BOE-A-2026-20742"]').first()).toHaveAttribute('href',/BOE-A-2026-20742/);
});

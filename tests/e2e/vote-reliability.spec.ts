import { expect,test } from './fixtures';

test('la convalidación distingue las dos fechas y cita la disposición exacta junto al efecto',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/parlamento/votaciones/congreso-xv-49-19');
  const brief=page.getByRole('region',{name:'Qué pasó y qué cambia'});
  await expect(brief.locator('[data-vote-effect]')).toContainText('23 de mayo de 2024');
  await expect(brief.locator('[data-vote-effect]')).toContainText('1 de noviembre de 2024');
  const proof=brief.getByRole('link',{name:'Fuente oficial del efecto documentado'});
  await expect(proof).toBeVisible();
  await expect(proof).toHaveAttribute('href',/BOE-A-2024-10235#df-14$/);
  await page.getByText('Ver detalles',{exact:true}).click();
  const date=page.getByRole('button',{name:'Localizar fuente de aplicación del nuevo régimen del subsidio'});
  await expect(date).toBeVisible();
  await date.click();
  await expect(proof).toBeFocused();
  await expect(page.locator('.vote-detail a[href$="BOE-A-2024-10235#df-14"]')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

test('la devolución de jornada cita el acta sin confundir qué se votó con qué cambió',async({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  const result=page.getByRole('region',{name:'Resultado de la votación'});
  await expect(result.locator('.vote-tally-context')).toHaveText('Qué se votó: Devolver el proyecto al Gobierno, no aprobarlo.');
  await expect(result.getByRole('link',{name:'Consultar el acta oficial'})).toHaveAttribute('href',/congreso\.es/);
  const proof=page.getByRole('button',{name:'Localizar fuente de lo votado'});
  await proof.click();
  await expect(result.getByRole('link',{name:'Consultar el acta oficial'})).toBeFocused();
  await expect(page.locator('[data-vote-effect]')).toHaveText('Efecto documentado: El proyecto quedó rechazado; este voto no redujo la jornada máxima de 40 a 37,5 horas.');
});

test('el bloque de enmiendas con alcance no confirmado no afirma que todas se votaran',async({page})=>{
  await page.goto('./#/parlamento/votaciones/congreso-14-20220203-s149-v2');
  await expect(page.getByRole('region',{name:'Qué pasó y qué cambia'})).toContainText('no que todas se incluyeran en el bloque votado');
  await page.getByText('Ver detalles',{exact:true}).click();
  await expect(page.getByRole('region',{name:'Comprobación de la ficha'})).toContainText('Texto exacto y explicación del acto: Pendiente');
});

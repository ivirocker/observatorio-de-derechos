import {expect,test} from './fixtures';

test('el histórico mantiene separados acto, resultado, efecto y fuente oficial en móvil',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  const votes = [
    ['congreso-14-20210128-s70-v7','BOE-A-2021-1614','No acredita si puede solicitarse hoy'],
    ['congreso-14-20210128-s70-v9','BOE-A-2021-1616','El límite se refiere a la redacción histórica'],
    ['congreso-14-20230214-s234-v2','DSCD-14-PL-243.PDF#page=58','no concedió la nacionalidad'],
    ['congreso-15-20240130-s18-v1','DSCD-15-PL-20.PDF#page=21','No se deduce vigencia ni aplicación individual'],
  ] as const;
  for(const [id,source,limit] of votes) {
    await page.goto('./#/parlamento/votaciones/'+id);
    await expect(page.getByRole('heading',{name:'Resultado de la votación'})).toBeVisible();
    await expect(page.getByRole('link',{name:'Consultar fuente del resultado formal'}))
      .toHaveAttribute('href',expect.stringContaining(source));
    await page.getByText('Ver detalles',{exact:true}).click();
    await page.getByText('Alcance y cuestiones pendientes',{exact:true}).click();
    await expect(page.getByText(limit,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
  }
});

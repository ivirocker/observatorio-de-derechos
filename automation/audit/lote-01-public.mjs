import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const out = 'audit-lote-01';
await mkdir(out, { recursive: true });
const base = 'https://ivirocker.github.io/observatorio-de-derechos/';
const entries = [
  ['congreso-14-20200204-s5-v3','Vigencia finalizada'],
  ['congreso-14-20200204-s5-v4','Vigencia finalizada'],
  ['congreso-14-20200218-s8-v2','En vigor'],
  ['congreso-xiv-s50-v16','En vigor'],
  ['congreso-xiv-eutanasia-conjunto','En vigor'],
];
const browser = await chromium.launch();
const report = [];
try {
  for (const [id, legal] of entries) {
    for (const width of [320,390,1280]) {
      const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block'});
      const page=await context.newPage();
      const entry={id,width};
      try {
        const response=await page.goto(base+'#/parlamento/votaciones/'+id,{waitUntil:'domcontentloaded',timeout:25000});
        entry.httpStatus=response?.status();
        await page.locator('.citizen-summary').waitFor({timeout:20000});
        entry.title=await page.locator('h1').innerText();
        entry.legal=await page.locator('.vote-brief-status').innerText();
        await page.locator('.vote-more > summary').click();
        await page.getByRole('heading',{name:'Antes, propuesta y resultado',exact:true}).waitFor({timeout:10000});
        entry.comparison=await page.locator('.citizen-comparison').innerText();
        entry.groupRows=await page.getByRole('table',{name:'Recuento por grupo parlamentario'}).locator('tbody tr').count();
        entry.scrollWidth=await page.evaluate(()=>document.documentElement.scrollWidth);
        entry.valid=entry.httpStatus===200&&entry.legal.includes(legal)&&entry.comparison.includes('Resultado:')&&entry.groupRows>0&&entry.scrollWidth<=width;
        await page.screenshot({path:out+'/'+id+'-'+width+'.png',fullPage:true,timeout:15000});
      } catch(error) {
        entry.error=String(error);
        entry.valid=false;
      } finally {
        report.push(entry);
        console.log('AUDIT PUBLIC: '+JSON.stringify(entry));
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
  await writeFile(out+'/public-report.json',JSON.stringify(report,null,2));
}
if (!report.length || report.some(row=>!row.valid)) process.exitCode=1;

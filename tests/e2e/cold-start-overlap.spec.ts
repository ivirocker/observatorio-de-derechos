import { expect, test } from './fixtures';

test.use({serviceWorkers:'block'});
test('prepara solo la vista activa sin esperar al manifiesto de datos', async ({page}) => {
  let release = () => {};
  const wait = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/data/manifest.json', async route => { await wait; await route.continue(); });
  const unrelated: string[]=[];
  page.on('request', request=>{if (/\/(?:NewsPage|GroupComparisonPage)-[^/]+\.js$/.test(request.url())) unrelated.push(request.url());});
  const prepared=page.waitForRequest(/\/ParliamentPage-[^/]+\.js$/);
  try {
    await page.goto('./#/parlamento',{waitUntil:'domcontentloaded'});
    await prepared;
    expect(unrelated).toEqual([]);
  } finally { release(); }
  await expect(page.getByRole('heading',{name:'Votaciones del Congreso'})).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Tema',exact:true})).toBeVisible();
});

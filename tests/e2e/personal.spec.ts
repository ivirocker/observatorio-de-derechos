import { expect,test } from './fixtures';
test('favoritos y búsquedas se conservan y recuperan sin cuenta',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto('./#/parlamento?q=121%2F000058&year=2025');
  const card=page.locator('.vote-card').first();
  await expect(card).toBeVisible();
  const marker=card.getByRole('button',{name:/Guardar en favoritos:/});
  await marker.click();
  await expect(card.getByRole('button',{name:/Quitar de favoritos:/})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Guardar búsqueda',exact:true}).click();
  await expect(page.getByRole('button',{name:'Búsqueda guardada',exact:true})).toBeDisabled();
  await page.getByRole('link',{name:'Mi espacio',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Votaciones favoritas (1)'})).toBeVisible();
  const favorite = page.locator('.personal-saved-vote');
  await expect(favorite).toContainText('Proyecto rechazado');
  await expect(favorite.locator('time')).toHaveAttribute('datetime','2025-09-10');
  await expect(page.getByRole('complementary',{name:'Estado del buzón editorial'})).toContainText('Mejora en proceso');
  await expect(page.getByRole('heading',{name:'Búsquedas guardadas (1)'})).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading',{name:'Votaciones favoritas (1)'})).toBeVisible();
  await page.getByRole('link',{name:'Reducción de la jornada laboral a 37,5 horas'}).click();
  await expect(page.getByRole('button',{name:/Quitar de favoritos:/})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name: 'Mi espacio' }).click();
  await page.getByRole('region',{name:'Búsquedas guardadas (1)'}).getByRole('link').click();
  await expect(page.getByLabel('Año de votación')).toHaveValue('2025');
  await expect(page.getByLabel('Asunto o expediente')).toHaveValue('121/000058');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link',{name:'Mi espacio',exact:true}).click();
  await page.getByText('Gestionar mis datos',{exact:true}).click();
  await page.getByRole('button',{name:'Borrar mis datos guardados'}).click();
  await page.getByRole('button',{name:'Confirmar borrado'}).click();
  await expect(page.getByRole('heading',{name:'Aún no tienes nada guardado'})).toBeVisible();
});
test('compartir y aportar evidencia prepara acciones explícitas',async({page})=>{
  await page.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value:string)=>{document.documentElement.dataset.copied=value;}}});
    window.open=(url?:string|URL)=>{document.documentElement.dataset.shared=String(url);return null;};
  });
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  await page.getByRole('button',{name:'Copiar enlace',exact:true}).click();
  await expect(page.getByText('Enlace copiado.',{exact:true})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-copied',/\/votaciones\/congreso-xv-130-10$/);
  await page.getByRole('button',{name:'Compartir por WhatsApp'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-shared',/^https:\/\/wa\.me\/\?text=/);
  await page.getByRole('link',{name:'Comunicar error o aportar fuente'}).click();
  const mailbox=page.getByRole('complementary',{name:'Estado del buzón editorial'});
  await expect(mailbox).toContainText('Mejora en proceso');
  await expect(mailbox).toContainText('todavía no está disponible');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.getByLabel('Tipo de aviso').selectOption({label:'Aportar fuente oficial'});
  await page.getByLabel('Descripción',{exact:true}).fill('Revisar el contenido con esta fuente oficial.');
  await page.getByRole('button',{name:'Preparar aviso'}).click();
  await expect(page.getByRole('alert')).toContainText('incluye un documento');
  await page.getByLabel('Enlace oficial',{exact:false}).fill('https://www.boe.es/buscar/doc.php?id=BOE-A-2025-1560');
  await page.getByRole('button',{name:'Preparar aviso'}).click();
  await expect(page.getByLabel('Texto para revisar')).toHaveValue(/congreso-xv-130-10/);
  await expect(page.getByRole('status')).toContainText('todavía no ha recibido');
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Copiar borrador'}).click();
  await expect(page.getByText('Borrador copiado.',{exact:true})).toBeVisible();
  const publicDraft=page.getByRole('button',{name:'Abrir borrador en GitHub'});
  await expect(publicDraft).toBeDisabled();
  await page.getByRole('checkbox',{name:'Entiendo que el aviso puede ser público.'}).check();
  await publicDraft.click();
  await expect(page.locator('html')).toHaveAttribute('data-shared',/^https:\/\/github\.com\/ivirocker\/observatorio-de-derechos\/issues\/new\?/);
});

test('seguir temas y trasladar preferencias mediante una copia local',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto('./#/parlamento?topic=laboral');
  await page.getByRole('button',{name:'Seguir este tema',exact:true}).click();
  await page.getByRole('link',{name:'Mi espacio',exact:true}).click();
  const topics=page.getByRole('region',{name:'Temas que sigo (1)'});
  await expect(topics.getByRole('link',{name:'Empleo y derechos laborales'})).toBeVisible();
  await page.reload();
  await expect(topics).toBeVisible();
  await page.getByText('Gestionar mis datos',{exact:true}).click();
  const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exportar preferencias'}).click();
  const file=await download;
  expect(file.suggestedFilename()).toBe('observatorio-preferencias.json');
  const path=await file.path();
  await page.getByRole('button',{name:'Borrar mis datos guardados'}).click();
  await page.getByRole('button',{name:'Confirmar borrado'}).click();
  await expect(page.getByRole('heading',{name:'Aún no tienes nada guardado'})).toBeVisible();
  await page.getByLabel('Importar copia de preferencias').setInputFiles(path!);
  await expect(page.getByText('Copia válida:',{exact:false})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Aún no tienes nada guardado'})).toBeVisible();
  await page.getByRole('button',{name:'Confirmar importación'}).click();
  await expect(topics).toBeVisible();
  await page.reload();
  await expect(topics).toBeVisible();
  await page.getByText('Gestionar mis datos',{exact:true}).click();
  await page.getByLabel('Importar copia de preferencias').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await expect(page.getByRole('alert')).toContainText('copia válida');
  await expect(topics).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Mi espacio muestra una bienvenida compacta y permite elegir un primer tema', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('./#/seguimiento');
  await expect(page.locator('.vote-index-header').getByRole('heading',{name:'Mi espacio',exact:true})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Aún no tienes nada guardado'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Explorar votaciones'})).toHaveAttribute('href','#/parlamento');
  await expect(page.getByRole('link',{name:'Ver novedades de mis temas'})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Exportar preferencias'})).toBeHidden();
  const chooser=page.getByRole('button',{name:'Elegir temas',exact:true});
  await expect(chooser).toHaveAttribute('aria-expanded','false');
  await chooser.click();
  const laboral=page.getByRole('checkbox',{name:'Empleo y derechos laborales',exact:true});
  await laboral.check();
  await expect(laboral).toBeChecked();
  await expect(page.getByRole('heading',{name:'Aún no tienes nada guardado'})).toHaveCount(0);
  await expect(page.getByRole('link',{name:'Ver novedades de mis temas'})).toHaveAttribute('href','#/novedades?followed=1');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(390);
});

test('sigue una iniciativa concreta desde su ficha y conserva la selección en Mi espacio',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  await page.goto('./#/parlamento/votaciones/congreso-xv-130-10');
  const follow=page.getByRole('button',{name:'Seguir esta iniciativa',exact:true});
  await expect(follow).toHaveAttribute('aria-pressed','false');
  await follow.click();
  await expect(page.getByRole('button',{name:'Dejar de seguir esta iniciativa',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('link',{name:'Mi espacio',exact:true}).click();
  const region=page.getByRole('region',{name:'Iniciativas y votaciones que sigo (1)'});
  await expect(region.getByText('Expediente 121/000058 · Legislatura XV')).toBeVisible();
  await expect(region.getByRole('link',{name:'Reducción de la jornada laboral a 37,5 horas'})).toBeVisible();
  await page.reload();
  await expect(region).toBeVisible();
  await region.getByRole('button',{name:'Dejar de seguir: Reducción de la jornada laboral a 37,5 horas'}).click();
  await expect(page.getByRole('heading',{name:'Aún no tienes nada guardado'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Mi espacio muestra primero lo guardado y reúne las categorías vacías debajo', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.addInitScript(()=>{
    const key='observatorio-library-v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({
      favorites:[],topics:[],following:[],searches:[{path:'#/parlamento?year=2025',title:'Votaciones de 2025'}],
    }));
  });
  await page.goto('./#/seguimiento');
  const searches=page.getByRole('region',{name:'Búsquedas guardadas (1)'});
  const prompts=page.getByRole('region',{name:'Añade más a Mi espacio'});
  await expect(searches.getByRole('link',{name:'Votaciones de 2025'})).toBeVisible();
  await expect(prompts).toBeVisible();
  const savedBox=await searches.boundingBox();
  const promptsBox=await prompts.boundingBox();
  expect(savedBox!.y).toBeLessThan(promptsBox!.y);
  for(const name of ['Votaciones favoritas (0)','Temas que sigo (0)','Iniciativas y votaciones que sigo (0)']) {
    await expect(page.getByRole('heading',{name,exact:true})).toHaveCount(0);
  }
  await expect(prompts.getByRole('listitem')).toHaveCount(3);
  const chooser=prompts.getByRole('button',{name:'Elegir temas',exact:true});
  await expect(chooser).toHaveAttribute('aria-controls','personal-topic-picker');
  await chooser.click();
  const firstOption=page.getByRole('group',{name:'Temas del Congreso'}).getByRole('checkbox').first();
  await expect(firstOption).toBeFocused();
  await page.getByRole('checkbox',{name:'Empleo y derechos laborales',exact:true}).check();
  await expect(page.getByRole('region',{name:'Temas que sigo (1)'})).toBeVisible();
  await expect(prompts.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button',{name:'Cerrar selector de temas',exact:true}).click();
  await expect(firstOption).toBeHidden();
  await page.reload();
  await expect(searches).toBeVisible();
  await expect(page.getByRole('region',{name:'Temas que sigo (1)'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('prioriza expedientes por actividad oficial sin reescribir sus preferencias', async ({page}) => {
  await page.setViewportSize({width:320,height:780});
  await page.addInitScript(()=>{
    const key='observatorio-library-v1';
    if(localStorage.getItem(key))return;
    localStorage.setItem(key,JSON.stringify({favorites:[],topics:[],searches:[],following:[
      {kind:'dossier',legislature:'XV',dossier:'121/000058',voteId:'congreso-xv-130-10',date:'2025-09-10',title:'Jornada'},
      {kind:'dossier',legislature:'XV',dossier:'100/000001',voteId:'voto-congreso-2024-01-18-articulo-49',date:'2024-01-18',title:'Artículo 49'},
      {kind:'dossier',legislature:'XV',dossier:'121/000016',voteId:'congreso-xv-eficiencia-justicia-exp-121-000016',date:'2024-12-19',title:'Eficiencia de la justicia'},
    ]}));
  });
  await page.goto('./#/seguimiento');
  const region=page.getByRole('region',{name:'Iniciativas y votaciones que sigo (3)'});
  await expect(region.getByRole('heading',{level:3})).toHaveText(['Eficiencia de la justicia','Artículo 49','Jornada']);
  await expect(region.locator('time[datetime="2025-01-03"]')).toBeVisible();
  await expect(region.getByText('Publicación en el BOE',{exact:false}).first()).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('observatorio-library-v1')!).following.map((item:{title:string})=>item.title))).toEqual(['Jornada','Artículo 49','Eficiencia de la justicia']);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

import type { Page, TestInfo } from '@playwright/test';
import { expect, test } from '../e2e/fixtures';

type Theme = 'light' | 'dark';
type Profile = { name: string; width: number; height: number };
const profiles: readonly Profile[] = [
  {name:'estrecho',width:320,height:568},
  {name:'plegado',width:344,height:882},
  {name:'móvil',width:390,height:844},
  {name:'móvil ancho',width:430,height:932},
  {name:'intermedio',width:540,height:720},
  {name:'horizontal',width:667,height:375},
  {name:'desplegado',width:720,height:900},
  {name:'tablet',width:768,height:1024},
  {name:'tablet horizontal',width:1024,height:768},
  {name:'escritorio',width:1440,height:900},
  {name:'escritorio grande',width:1920,height:1080},
];
const themes = ['light','dark'] as const;
const enlarged = new Set([320,344,390,540,667,720,768,1440]);

async function setText(page: Page, percent: number) {
  // Emulate the browser's default font preference without scaling the viewport.
  // This is a root-font reflow test, not a native OS/browser zoom claim.
  await page.evaluate(value=>{document.documentElement.style.fontSize=value+'%';},percent);
  expect(await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize))).toBeCloseTo(16*percent/100,0);
}

async function go(page: Page, path: string, marker: string, scale: number) {
  await page.goto('./'+path);
  await setText(page,scale);
  await expect(page.locator(marker).first()).toBeVisible({timeout:30_000});
  await expect(page.getByRole('main').getByRole('heading',{level:1})).toBeVisible();
}

async function inspect(page: Page, info: TestInfo, label: string, theme: Theme, dialog?: string) {
  await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
  await page.evaluate(()=>document.fonts.ready);
  await expect.poll(()=>page.evaluate(()=>{
    const nav=document.querySelector<HTMLElement>('.primary-nav')!;
    return Math.abs(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--primary-nav-height'))-nav.getBoundingClientRect().height);
  }),{message:label+' reserva de navegación'}).toBeLessThanOrEqual(1);
  const issues=await page.evaluate(({dialog})=>{
    const issues:string[]=[];
    const width=document.documentElement.clientWidth;
    const nav=document.querySelector<HTMLElement>('.primary-nav')!;
    const head=document.querySelector<HTMLElement>('.site-header')!;
    const navBox=nav.getBoundingClientRect(), headBox=head.getBoundingClientRect();
    const root=dialog?document.querySelector<HTMLElement>(dialog)!:document.querySelector<HTMLElement>('#root')!;
    if(document.documentElement.scrollWidth>width+1) issues.push('desbordamiento documento '+document.documentElement.scrollWidth+'/'+width);
    if(Math.abs(navBox.bottom-innerHeight)>1) issues.push('navegación fuera del viewport');
    if(navBox.top-headBox.bottom<96) issues.push('espacio de lectura inferior a 96px: '+Math.round(navBox.top-headBox.bottom));
    const brand=head.querySelector('.brand')?.getBoundingClientRect();
    const controls=head.querySelector('.header-controls')?.getBoundingClientRect();
    if(brand&&controls&&(brand.right>controls.left+1||brand.left< -1||controls.right>width+1))issues.push('marca y controles de cabecera solapados o fuera de pantalla');
    const newsIcon=nav.querySelector('.primary-nav-link:has(.primary-nav-news) .primary-nav-icon > svg')?.getBoundingClientRect();
    const newsCount=nav.querySelector('.primary-nav-news')?.getBoundingClientRect();
    if(newsIcon&&newsCount&&newsCount.width&&newsCount.height&&Math.min(newsIcon.right,newsCount.right)-Math.max(newsIcon.left,newsCount.left)>1&&Math.min(newsIcon.bottom,newsCount.bottom)-Math.max(newsIcon.top,newsCount.top)>1)issues.push('contador de novedades sobre el icono');
    const visible=(el:Element)=>{
      const rect=el.getBoundingClientRect();
      const style=getComputedStyle(el);
      if(!(rect.width>0&&rect.height>0&&style.visibility!=='hidden')||el.closest('[hidden],.visually-hidden,.primary-nav-sr'))return false;
      // Closed native details may still expose descendant rectangles in Firefox.
      for(let d=el.closest('details:not([open])');d;d=d.parentElement?.closest('details:not([open])')??null){
        if(el!==d&&!d.querySelector(':scope > summary')?.contains(el))return false;
      }
      return true;
    };
    const identify=(el:Element)=>(el.tagName+' '+el.className.toString()+' '+(el.textContent??'').trim().slice(0,55)).trim();
    // Horizontal table scrolling is permitted only in its own region.
    const scopedScroll=(el:Element)=>{
      for(let p=el.parentElement;p&&p!==root;p=p.parentElement){
        if(/auto|scroll/.test(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+1)return true;
      }
      return false;
    };
    if(dialog){
      const bounds=root.getBoundingClientRect();
      if(bounds.left< -1||bounds.right>width+1||bounds.top< -1||bounds.bottom>innerHeight+1)issues.push('diálogo fuera de pantalla');
    }
    const selector='h1,h2,h3,h4,button,a.button,summary,label,select,input:not([type=checkbox]):not([type=radio]),textarea,.primary-nav-link,.header-controls button,.vote-card,.vote-brief,.vote-result,.vote-documentation,.comparison-mobile-card,.comparison-table-scroll,.personal-panel,.news-toolbar,.news-archive';
    for(const el of root.querySelectorAll<HTMLElement>(selector)){
      if(!visible(el)||scopedScroll(el))continue;
      const rect=el.getBoundingClientRect();
      if(rect.left< -1||rect.right>width+1)issues.push('fuera de pantalla: '+identify(el));
      if(el.matches('.primary-nav-link,.header-controls button')&&Math.min(rect.width,rect.height)<43.5)issues.push('objetivo táctil pequeño: '+identify(el));
      const style=getComputedStyle(el);
      if(el.matches('input,textarea,select,.comparison-table-scroll')||/auto|scroll/.test(style.overflowX))continue;
      if(el.clientWidth>0&&el.scrollWidth>el.clientWidth+2)issues.push('desbordamiento interno: '+identify(el));
      if(!el.matches('button,a.button,summary,.primary-nav-link,h1,h2,h3,h4'))continue;
      // Text ranges detect clipped labels even if the body itself does not scroll.
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const node=walker.currentNode;
        if(!node.textContent?.trim()||!node.parentElement||!visible(node.parentElement)||node.parentElement.closest('svg,.visually-hidden,.primary-nav-sr'))continue;
        const range=document.createRange();range.selectNodeContents(node);
        for(const textRect of range.getClientRects()){
          if(textRect.width&&textRect.height&&(textRect.left<rect.left-2||textRect.right>rect.right+2))issues.push('texto fuera de su control: '+identify(el));
        }
      }
    }
    return [...new Set(issues)].slice(0,30);
  },{dialog});
  if(!dialog){
    await expect.poll(()=>page.evaluate(()=>{
      window.scrollTo(0,document.documentElement.scrollHeight);
      const footer=document.querySelector('.site-footer')!;
      return footer.getBoundingClientRect().bottom-document.querySelector('.primary-nav')!.getBoundingClientRect().top;
    }),{message:label+' pie accesible'}).toBeLessThanOrEqual(2);
    await page.evaluate(()=>window.scrollTo(0,0));
  }
  if(issues.length){
    console.log('RESPONSIVE_ISSUES '+JSON.stringify({profile:info.title,label,issues}));
    await info.attach(label,{body:JSON.stringify(issues),contentType:'application/json'});
    await info.attach(label+'-screen',{body:await page.screenshot(),contentType:'image/png'});
  }
  expect.soft(issues,label).toEqual([]);
}

async function exercise(page: Page, info: TestInfo, profile: Profile, theme: Theme, scale: number) {
  await page.setViewportSize({width:profile.width,height:profile.height});
  await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
  await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
  const check=(name:string,dialog?:string)=>inspect(page,info,name,theme,dialog);
  await go(page,'#/parlamento','.vote-card',scale);
  const card=page.locator('.vote-card').first();
  const href=(await card.locator('h2 a').getAttribute('href'))!;
  expect(href).toBeTruthy();
  await check('votaciones');
  await page.getByText('Más filtros',{exact:true}).click();
  await expect(page.locator('.vote-more-filters select').first()).toBeVisible();
  await check('filtros');
  await page.getByRole('button',{name:'Buscar en el Observatorio'}).click();
  await expect(page.locator('#header-search-dialog')).toBeVisible();
  await check('buscador','#header-search-dialog');
  await page.getByRole('button',{name:'Cerrar buscador'}).click();
  await page.getByRole('button',{name:'Más opciones'}).click();
  await expect(page.locator('#header-menu-dialog')).toBeVisible();
  await check('menú','#header-menu-dialog');
  await page.getByRole('button',{name:'Cerrar opciones'}).click();
  await card.locator('.favorite-button').click();
  await expect(card.locator('.favorite-button')).toHaveAttribute('aria-pressed','true');

  await go(page,href,'.vote-detail',scale);
  const follow=page.getByRole('button',{name:/^Seguir esta (iniciativa|votación)$/});
  await follow.click();
  await expect(page.getByRole('button',{name:/^Dejar de seguir esta (iniciativa|votación)$/})).toHaveAttribute('aria-pressed','true');
  await check('ficha y seguimiento');
  await page.locator('.vote-more > summary').click();
  await page.locator('.vote-detail details').evaluateAll(nodes=>{for(const node of nodes)(node as HTMLDetailsElement).open=true;});
  await check('ficha desplegada');

  await go(page,'#/novedades','.news-page',scale);
  await expect(page.locator('.news-page')).not.toHaveAttribute('data-news-state','loading',{timeout:30_000});
  await expect(page.getByRole('heading',{name:'Últimas votaciones',exact:true})).toBeVisible();
  await check('novedades');
  await page.locator('.news-filter-panel > summary').click();
  await page.locator('.news-archive').first().locator(':scope > summary').click();
  await check('novedades filtros y archivo');

  await go(page,'#/comparador','.group-comparison',scale);
  await page.getByText('Elegir grupos',{exact:true}).click();
  await check('comparar selector');
  await page.locator('.comparison-options input').nth(0).check();
  await page.locator('.comparison-options input').nth(1).check();
  await page.getByRole('button',{name:'Ver votaciones',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Votaciones, una a una'})).toBeVisible();
  await check('comparar con datos');
  await page.locator('.comparison-overview > summary').click();
  await check('comparar resumen');

  await go(page,'#/seguimiento','.personal-page',scale);
  await expect(page.locator('.personal-saved-vote').first()).toBeVisible();
  await expect(page.locator('[aria-labelledby=initiative-follow-heading] .personal-saved-vote').first()).toBeVisible();
  await page.locator('.personal-data > summary').click();
  await check('mi espacio');
  await go(page,'#/avisos','.feedback-page',scale);
  await page.locator('textarea[name=issue]').fill('Prueba local de la interfaz, sin envío.');
  await page.getByRole('button',{name:'Preparar aviso'}).click();
  await expect(page.getByRole('heading',{name:'Borrador del aviso'})).toBeVisible();
  await check('avisos y borrador');
  for(const [route,title] of [['acerca','Acerca del Observatorio'],['metodologia','Metodología y criterios'],['fuentes','Fuentes y fiabilidad']] as const){
    await go(page,'#/'+route,'.project-info-header',scale);
    await expect(page.getByRole('heading',{name:title,level:1})).toBeVisible();
    await check(route);
  }
  console.log('RESPONSIVE_COMPLETE '+JSON.stringify({profile:profile.name,width:profile.width,height:profile.height,theme,scale,engine:info.project.name}));
}

for(const profile of profiles) for(const theme of themes) for(const scale of (enlarged.has(profile.width)?[100,150,200]:[100])){
  test(profile.name+' '+profile.width+'×'+profile.height+' '+theme+' '+scale+'%',async({page},info)=>{
    await exercise(page,info,profile,theme,scale);
  });
}

for(const theme of themes) for(const scale of [100,150,200]){
  test('plegado/desplegado en sesión '+theme+' '+scale+'%',async({page},info)=>{
    await page.setViewportSize({width:344,height:882});
    await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
    await go(page,'#/parlamento?year=2025','.vote-card',scale);
    const link=page.locator('.vote-card h2 a').first();
    const href=await link.getAttribute('href');
    const before=page.url();
    await inspect(page,info,'plegado',theme);
    await page.setViewportSize({width:720,height:900});
    await expect(link).toHaveAttribute('href',href!);
    expect(page.url()).toBe(before);
    await inspect(page,info,'desplegado',theme);
    await page.setViewportSize({width:344,height:882});
    await expect(link).toHaveAttribute('href',href!);
    expect(page.url()).toBe(before);
    await inspect(page,info,'replegado',theme);
  });
}

import { chromium, devices } from 'playwright';
const origins = process.argv.slice(2);
if (origins.length<1 || origins.length>2 || origins.some(url=>!url.endsWith('/'))) throw new Error('Provide one or two static base URLs, ending in /.');
const browser=await chromium.launch();
const labels = origins.length===2 ? ['base','candidate'] : ['sample'];
const routes=[['','Inicio'],['#/parlamento','Votaciones'],['#/parlamento/votaciones/congreso-xv-130-10','Ficha']];
try {
  for(const [route,name] of routes){
    for(let i=0;i<5;i++){
      const order=i%2 ? [...origins.keys()].reverse() : [...origins.keys()];
      for(const version of order){
        const context=await browser.newContext({...devices['Pixel 7'], serviceWorkers:'block'});
        try {
          const page=await context.newPage();
          const cdp=await context.newCDPSession(page);
          await cdp.send('Network.enable');
          await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
          await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:1250000,uploadThroughput:250000});
          await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
          await page.addInitScript(()=>{
            window.measure={lcp:0,cls:0,element:''};
            new PerformanceObserver(l=>{for(const r of l.getEntries()){window.measure.lcp=r.startTime;window.measure.element=r.element?.textContent?.trim().slice(0,100)??'';}}).observe({type:'largest-contentful-paint',buffered:true});
            let start=0,last=0,sum=0;
            new PerformanceObserver(l=>{for(const r of l.getEntries()){if(r.hadRecentInput) continue;if(r.startTime-last>1000||r.startTime-start>5000||!sum){sum=0;start=r.startTime;}last=r.startTime;sum+=r.value;window.measure.cls=Math.max(sum,window.measure.cls);}}).observe({type:'layout-shift',buffered:true});
          });
          await page.goto(origins[version]+route);
          await page.locator('main h1').first().waitFor({state:'visible'});
          await page.waitForTimeout(1700);
          console.log(JSON.stringify({version:labels[version],name,i,...await page.evaluate(()=>({...window.measure,bytes:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].reduce((n,r)=>n+r.transferSize,0),heading:document.querySelector('main h1')?.textContent}))}));
        } finally {await context.close();}
      }
    }
  }
} finally {await browser.close();}

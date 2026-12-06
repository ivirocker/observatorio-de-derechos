import { describe, expect, it } from 'vitest';
import { acquireParliament } from '../../automation/history/parliamentary.ts';
import { createSourceClient } from '../../automation/sources/http.ts';
import { createCongressConnector } from '../../automation/sources/congress.ts';
import { collectCongressRecord } from '../../automation/history/congress-register.ts';

describe('reconstrucción parlamentaria', () => {
  it('publica recuentos agregados sin datos nominales y omite desgloses que no cuadran', async () => {
    const nominal = [
      { diputado: 'Dato nominal de prueba 1', grupo: 'GP', voto: 'Sí' },
      { diputado: 'Dato nominal de prueba 2', grupo: 'GP', voto: 'No' },
      { diputado: 'Dato nominal de prueba 3', grupo: 'GS', voto: 'Abstención' },
    ];
    const request = async () => Response.json({
      informacion: { fecha: '04/01/2020', sesion: 1, numeroVotacion: 1, textoExpediente: 'Medida de prueba' },
      totales: { presentes: 3, afavor: 1, enContra: 1, abstenciones: 1, noVotan: 0 },
      votaciones: nominal,
    });
    const url = 'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion001/20200104/Votacion001/VOT_20200104120000.json';
    const query = () => collectCongressRecord(createCongressConnector(createSourceClient({ attempts: 1, request })), url, '2026-12-04');
    const result = await query();
    expect(result.groups).toEqual([
      { label: 'GP', tallies: { for: 1, against: 1, abstentions: 0 } },
      { label: 'GS', tallies: { for: 0, against: 0, abstentions: 1 } },
    ]);
    expect(JSON.stringify(result)).not.toContain('Dato nominal');
    nominal.pop();
    const incomplete = await query();
    expect(incomplete.groups).toEqual([]);
    expect(incomplete.tallies).toEqual(result.tallies);
  });

  it('reanuda, deduplica fechas y conserva el fallo con su categoría', async () => {
    const requested: string[] = [];
    const client = createSourceClient({ attempts: 1, minIntervalMs: 0, request: async (input) => {
      const url = new URL(String(input));
      requested.push(url.href);
      if (url.hostname.endsWith('senado.es')) throw new Error('No debe consultar el Senado');
      if (url.searchParams.get('targetDate') === '05/01/2020') return new Response('Error temporal', { status: 503 });
      const html = '<script>var diasVotaciones = [20191212, 20200104, 20200104, 20200105]</script><option> XIV Legislatura</option>';
      return new Response(html, { headers: { 'content-type': 'text/html' } });
    } });
    const first = await acquireParliament(client, { schemaVersion: 1, jobs: {} }, '2026-12-01', 2);
    expect(requested).toHaveLength(2);
    expect(Object.values(first.jobs).filter(({ day }) => day === '2020-01-04')).toHaveLength(1);
    expect(Object.values(first.jobs).some(({ day }) => day === '2019-12-12')).toBe(false);
    const restored = JSON.parse(JSON.stringify(first)) as typeof first;
    restored.jobs['senate-catalog:https://www.senado.es/'] = { kind: 'senate-catalog', url: 'https://www.senado.es/', legislature: '', attempts: 0 };
    const second = await acquireParliament(client, restored, '2026-12-02', 12);
    const historicalCatalog = second.jobs['congress-catalog:https://www.congreso.es/es/opendata/votaciones?targetLegislatura=XIV'];
    expect(historicalCatalog?.attempts).toBe(1);
    expect(requested.some(url => new URL(url).hostname.endsWith('senado.es'))).toBe(false);
    expect(second.jobs['senate-catalog:https://www.senado.es/']?.attempts).toBe(0);
    expect(Object.values(second.jobs).some(({ error }) => error === 'http-503')).toBe(true);
    expect(Object.values(second.jobs).some(({ day, error }) => day?.startsWith('2020-01-') && error === 'format')).toBe(true);
  });
});

it('reserva trabajo de recuperación para los dos bloques y no vuelve a intentar el mismo día',async()=>{
  const requested:string[]=[];
  const today='2026-12-05';
  // Advance a virtual clock for the simulated HTTP backoff; production delays remain intact.
  let now=Date.parse(today+'T12:00:00Z');
  const client=createSourceClient({attempts:1,minIntervalMs:0,maxRequests:40,now:()=>now,wait:async ms=>{now+=ms;},request:async input=>{
    const url=new URL(String(input));requested.push(url.href);
    if(url.hostname!=='www.congreso.es')throw Error('Fuente inesperada');
    if(url.searchParams.get('targetDate'))return new Response('Error temporal',{status:503});
    return new Response('<script>var diasVotaciones = [20260102,20250103,20240104,20230105,20220106,20210107,20200108,20270109]</script>',{headers:{'content-type':'text/html'}});
  }});
  const state=await acquireParliament(client,{schemaVersion:1,jobs:{}},today,20);
  const dated=Object.values(state.jobs).filter(job=>job.kind==='congress-session'&&job.attemptedOn===today);
  expect(dated.some(job=>job.day?.startsWith('2026'))).toBe(true);
  expect(dated.some(job=>job.day?.startsWith('2025'))).toBe(true);
  expect(dated.some(job=>job.day?.startsWith('2020'))).toBe(true);
  expect(Object.values(state.jobs).some(job=>job.day==='2027-01-09')).toBe(false);
  expect(new Set(requested).size).toBe(requested.length);
  const earlier=Object.fromEntries(Object.entries(state.jobs).filter(([,job])=>job.attemptedOn===today).map(([id,job])=>[id,job.attempts]));
  await acquireParliament(client,state,today,10);
  expect(Object.entries(earlier).every(([id,count])=>(state.jobs[id]?.attempts??0)===count)).toBe(true);
});

it('no aplica el descanso histórico a catálogos activos ni a nuevas sesiones', async()=>{
  const today='2026-12-06';
  const base='https://www.congreso.es/es/opendata/votaciones';
  const current=base+'?targetLegislatura=XV';
  const historic=base+'?targetLegislatura=XIV&targetDate=05%2F01%2F2020';
  const requested:string[]=[];
  const request=async(input:RequestInfo|URL)=>{
    const url=new URL(String(input));requested.push(url.href);
    const html='<script>var diasVotaciones = [20261205]</script>';
    return new Response(html,{headers:{'content-type':'text/html'}});
  };
  const failed={attempts:3,attemptedOn:'2026-12-05',error:'http-503',consecutiveFailures:3};
  const state=await acquireParliament(createSourceClient({attempts:1,minIntervalMs:0,request}),{
    schemaVersion:1,jobs:{
      ['congress-catalog:'+base]:{kind:'congress-catalog',url:base,legislature:'',...failed},
      ['congress-catalog:'+current]:{kind:'congress-catalog',url:current,legislature:'XV',...failed},
      ['congress-session:'+historic]:{kind:'congress-session',url:historic,legislature:'XIV',day:'2020-01-05',...failed},
    }
  },today,6);
  expect(requested).toContain(base);
  expect(requested).toContain(current);
  expect(requested).not.toContain(historic);
  expect(Object.values(state.jobs).some(job=>job.kind==='congress-session'&&job.day==='2026-12-05')).toBe(true);
  expect(state.jobs['congress-session:'+historic]?.attempts).toBe(3);
});

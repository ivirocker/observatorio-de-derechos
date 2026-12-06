import { expect, it } from 'vitest';
import { extendBoeTail, type BoeTail } from '../../automation/history/boe-tail.ts';
import { createSourceClient } from '../../automation/sources/http.ts';

it('reanuda fechas nuevas del BOE y conserva un fallo sin darlo por resuelto', async () => {
  const days: string[] = [];
  let temporaryFailure = true;
  const client = createSourceClient({ attempts: 1, minIntervalMs: 0, request: async (input) => {
    const url = new URL(String(input));
    if (url.pathname.endsWith('calendarios.php')) return new Response('Error temporal', { status: 503 });
    const day = url.pathname.split('/').at(-1)!;
    days.push(day);
    if (temporaryFailure && day === '20261204') return new Response('Error temporal', { status: 503 });
    return Response.json({ status: { code: 200 }, data: { sumario: {
      metadatos: { publicacion: 'BOE', fecha_publicacion: day },
      diario: [{ seccion: { departamento: { epigrafe: {
        item: { identificador: 'BOE-A-2026-1', titulo: 'Real Decreto de protección de datos y desconexión digital' },
      } } } }],
    } } });
  } });
  const tail: BoeTail = {};
  expect(await extendBoeTail(client, tail, '2026-12-02', '2026-12-05', 3)).toBe(3);
  expect(tail['2026-12-03']).toMatchObject({ state: 'retrieved', candidates: [{ id: 'BOE-A-2026-1', rank: 2 }] });
  expect(tail['2026-12-04']).toMatchObject({ state: 'failed', attempts: 1, error: 'http-503' });
  expect(await extendBoeTail(client, tail, '2026-12-02', '2026-12-05', 3)).toBe(0);
  temporaryFailure = false;
  const resumed = JSON.parse(JSON.stringify(tail)) as BoeTail;
  await extendBoeTail(client, resumed, '2026-12-02', '2026-12-06', 3);
  expect(resumed['2026-12-04']).toMatchObject({ state: 'retrieved' });
  expect(days).toEqual(['20261203', '20261204', '20261205', '20261204']);
});

it('no oculta una edición nueva por el descanso de un sumario histórico',async()=>{
  const requested:string[]=[];
  const client=createSourceClient({attempts:1,minIntervalMs:0,request:async input=>{
    const url=new URL(String(input));
    if(url.pathname.endsWith('calendarios.php'))return new Response('Error temporal',{status:503});
    const day=url.pathname.split('/').at(-1)!;
    requested.push(day);
    return Response.json({status:{code:200},data:{sumario:{metadatos:{publicacion:'BOE',fecha_publicacion:day},diario:[{seccion:{departamento:{epigrafe:{item:{identificador:'BOE-A-2026-1',titulo:'Real Decreto de protección de datos y desconexión digital'}}}}}]}}});
  }});
  const old='2026-12-01';
  const recent='2026-12-19';
  const tail:BoeTail={};
  // Previous days have already been retrieved; use the same validated synthetic shape.
  const source={url:'https://www.boe.es/datosabiertos/api/boe/sumario/20261202',sha256:'a'.repeat(64),consultedAt:'2026-12-20T08:30:00Z',mediaType:'application/json'};
  for(let n=2;n<19;n++)tail['2026-12-'+String(n).padStart(2,'0')]={state:'retrieved',source,candidates:[]};
  tail[old]={state:'failed',error:'http-503',attempts:3,attemptedOn:'2026-12-19'};
  await extendBoeTail(client,tail,'2026-11-30','2026-12-20',3);
  expect(requested).toEqual(['20261219']);
  expect(tail[recent]).toMatchObject({state:'retrieved'});
  expect(tail[old]).toMatchObject({state:'failed',attempts:3});
});

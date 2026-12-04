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

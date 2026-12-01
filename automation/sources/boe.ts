import { date } from '../../shared/validation/fields.ts';

export async function fetchBoeSummary(day: string, request: typeof fetch = fetch): Promise<unknown> {
  const key = date(day, 'Fecha BOE').replaceAll('-', '');
  const response = await request('https://www.boe.es/datosabiertos/api/boe/sumario/' + key, {
    headers: { Accept: 'application/json' },
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error('El BOE respondió con HTTP ' + response.status + '.');
  return response.json();
}

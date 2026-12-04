import { describe, expect, it } from 'vitest';
import { acquireParliament } from '../../automation/history/parliamentary.ts';
import { createSourceClient } from '../../automation/sources/http.ts';

describe('reconstrucción parlamentaria', () => {
  it('reanuda, deduplica fechas y conserva el fallo con su categoría', async () => {
    const requested: string[] = [];
    const client = createSourceClient({ attempts: 1, minIntervalMs: 0, request: async (input) => {
      const url = new URL(String(input));
      requested.push(url.href);
      if (url.hostname.endsWith('senado.es')) return new Response('Error temporal', { status: 503 });
      const html = '<script>var diasVotaciones = [20191212, 20200104, 20200104, 20200105]</script><option> XIV Legislatura</option>';
      return new Response(html, { headers: { 'content-type': 'text/html' } });
    } });
    const first = await acquireParliament(client, { schemaVersion: 1, jobs: {} }, '2026-12-01', 2);
    expect(requested).toHaveLength(2);
    expect(Object.values(first.jobs).filter(({ day }) => day === '2020-01-04')).toHaveLength(1);
    expect(Object.values(first.jobs).some(({ day }) => day === '2019-12-12')).toBe(false);
    const restored = JSON.parse(JSON.stringify(first)) as typeof first;
    const second = await acquireParliament(client, restored, '2026-12-02', 5);
    expect(requested.slice(2)).not.toContain('https://www.congreso.es/es/opendata/votaciones?targetLegislatura=XIV');
    expect(Object.values(second.jobs).some(({ error }) => error === 'http-503')).toBe(true);
    expect(Object.values(second.jobs).some(({ day, error }) => day?.startsWith('2020-01-') && error === 'format')).toBe(true);
  });
});

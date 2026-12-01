import { expect, it, vi } from 'vitest';
import { workersAiStatus } from '../../automation/ai/workers-ai.ts';
import { extractBoeCandidates } from '../../automation/legislation/boe-summary.ts';
import { fetchBoeSummary } from '../../automation/sources/boe.ts';

it('consulta el sumario oficial y normaliza disposiciones sin escribir el corte', async () => {
  const input = {
    data: { sumario: { diario: [{ seccion: { texto: { departamento: { texto: { epigrafe: [{
      item: [
        { identificador: 'BOE-A-2024-3099', titulo: 'Reforma del artículo 49' },
        { identificador: 'BOE-A-2024-3099', titulo: 'Reforma del artículo 49' },
        { identificador: 'BOE-B-2024-100', titulo: 'Anuncio' },
      ],
    }] } } } } }] } },
  };
  const request = vi.fn<typeof fetch>().mockResolvedValue(Response.json(input));
  const result = await fetchBoeSummary('2024-02-17', request);
  expect(request).toHaveBeenCalledWith(
    'https://www.boe.es/datosabiertos/api/boe/sumario/20240217',
    expect.objectContaining({ headers: { Accept: 'application/json' } }),
  );
  expect(extractBoeCandidates(result)).toEqual([{ id: 'BOE-A-2024-3099', title: 'Reforma del artículo 49' }]);
});

it('muestra errores de la fuente y el estado de IA sin revelar valores', async () => {
  const request = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 503 }));
  await expect(fetchBoeSummary('2024-02-17', request)).rejects.toThrow('HTTP 503');
  expect(() => extractBoeCandidates({ data: { sumario: {} } })).toThrow('no contiene un diario');
  expect(workersAiStatus({})).toBe('sin configurar');
  expect(workersAiStatus({ CLOUDFLARE_AI_MODEL: 'modelo-ejemplo' })).toBe('configuración incompleta');
});

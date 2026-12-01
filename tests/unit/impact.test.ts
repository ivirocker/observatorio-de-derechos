import { describe, expect, it } from 'vitest';
import { classifyImpact } from '../../shared/analysis/impact.ts';
import type { Effect } from '../../shared/model/catalog.ts';
import { parseRoute } from '../../src/navigation/routes';

describe('motor de clasificación', () => {
  const expansion: Effect = { direction: 'ampliación', text: 'Ampliación acreditada', references: ['evidencia'] };
  const restriction: Effect = { direction: 'restricción', text: 'Restricción acreditada', references: ['evidencia'] };

  it('distingue las cuatro clases a partir de efectos acreditados', () => {
    expect(classifyImpact([])).toBe('Pendiente de evaluación');
    expect(classifyImpact([expansion])).toBe('Ganancia');
    expect(classifyImpact([restriction])).toBe('Pérdida');
    expect(classifyImpact([expansion, restriction])).toBe('Mixto');
  });
});

describe('navegación estática', () => {
  it('acepta enlaces directos y rechaza rutas ajenas al catálogo', () => {
    expect(parseRoute('#/cambios/reforma-articulo-49-2024')).toEqual({ page: 'detail', id: 'reforma-articulo-49-2024' });
    expect(parseRoute('#/cambios')).toEqual({ page: 'catalog' });
    expect(parseRoute('#/cambios/%2e%2e')).toEqual({ page: 'missing' });
  });
});

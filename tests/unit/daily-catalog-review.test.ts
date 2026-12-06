import { describe, expect, it } from 'vitest';
import { dailyCatalogReviewIds } from '../../automation/ai/command.ts';

describe('revisión editorial diaria de reserva', () => {
  it('no repite fichas dentro de un lote y respeta el máximo', () => {
    expect(dailyCatalogReviewIds([], '2026-12-06')).toEqual([]);
    expect(dailyCatalogReviewIds(['a', 'a'], '2026-12-06')).toEqual(['a']);
    expect(dailyCatalogReviewIds(['c','b','a','d'], '2026-12-06')).toHaveLength(2);
  });
  it('rota por día UTC y conserva el mismo resultado durante un reintento', () => {
    const ids = ['d','b','c','a'];
    const first = dailyCatalogReviewIds(ids,'2026-12-06');
    expect(dailyCatalogReviewIds([...ids].reverse(),'2026-12-06')).toEqual(first);
    expect(dailyCatalogReviewIds(ids,'2026-12-07').filter(id => first.includes(id))).toEqual([]);
    expect(dailyCatalogReviewIds(ids,'2026-12-08')).toEqual(first);
    expect(() => dailyCatalogReviewIds(ids,'invalid')).toThrow();
  });
});

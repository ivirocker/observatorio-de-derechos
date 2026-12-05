import { describe, expect, it } from 'vitest';
import { voteDistribution } from '../../src/data/vote-distribution';

describe('distribuciones proporcionales de voto', () => {
  it('utiliza los votos de los tres sentidos y conserva los recuentos exactos', () => {
    const result = voteDistribution({ for: 178, against: 170, abstentions: 0 })!;
    expect(result.total).toBe(348);
    expect(result.segments.map(segment => segment.count)).toEqual([178, 170, 0]);
    expect(result.segments[0]!.percent).toBeCloseTo(51.149425);
    expect(result.segments[1]!.percent).toBeCloseTo(48.850575);
    expect(result.segments.reduce((sum, segment) => sum + segment.width, 0)).toBeCloseTo(100);
    expect(result.segments[2]!.width).toBe(0);
  });
  it('no interpreta la ausencia de dato como cero', () => {
    expect(voteDistribution({ for: 1, against: null, abstentions: 0 })).toBeUndefined();
    expect(voteDistribution({ for: 0, against: 0, abstentions: 0 })).toBeUndefined();
    expect(voteDistribution({ for: -1, against: 2, abstentions: 0 })).toBeUndefined();
  });
  it('muestra unanimidad sin segmentos de ancho ficticio', () => {
    const result = voteDistribution({ for: 0, against: 0, abstentions: 8 })!;
    expect(result.segments.map(segment => segment.width)).toEqual([0, 0, 100]);
  });
});

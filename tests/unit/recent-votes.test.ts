import { describe, expect, it } from 'vitest';
import { madridDay, recentVoteCounts } from '../../src/data/recent-votes';

describe('votaciones recientes por tema', () => {
  it('incluye hoy y seis días anteriores, excluye antiguas y futuras y no duplica temas', () => {
    const counts = recentVoteCounts([
      { date: '2026-12-05', topics: ['laboral', 'laboral', 'autonomos'] },
      { date: '2026-11-29', topics: ['laboral'] },
      { date: '2026-11-28', topics: ['laboral'] },
      { date: '2026-12-06', topics: ['vivienda'] },
      { date: '2020-01-01', topics: ['pensiones'] },
    ], '2026-12-05');
    expect([...counts]).toEqual([['laboral', 2], ['autonomos', 1]]);
  });
  it('utiliza el día de Madrid, incluso cerca de la medianoche', () => {
    expect(madridDay(new Date('2026-12-04T23:30:00Z'))).toBe('2026-12-05');
  });
});

import { describe, expect, it } from 'vitest';
import type { CongressVote } from '../../src/data/congress-votes';
import { compareCongressGroups, comparisonGroups, groupPosition } from '../../src/data/group-comparison';

const group = (label: string, a: number | null, b: number | null, c: number | null) => ({ id: label, label, tallies: { for: a, against: b, abstentions: c } });
const vote = (id: string, groups: CongressVote['groups']) => ({ id, groups } as CongressVote);
describe('comparación de grupos sobre actos idénticos', () => {
  const votes = [
    vote('1',[group('Popular',10,0,0),group('Socialista',0,8,0)]),
    vote('2',[group('Popular',4,3,0),group('Socialista',0,0,7)]),
    vote('3',[group('Popular',5,0,0)]),
    vote('4',[group('Popular',0,0,0),group('Socialista',0,0,1)]),
    vote('5',[group('Popular',1,null,0),group('Socialista',5,0,0)]),
  ];
  it('solo usa la muestra común y conserva división, abstenciones, cero y ausencia', () => {
    const result = compareCongressGroups(votes,comparisonGroups(votes));
    expect(result.rows).toHaveLength(5);
    expect(result.commonCount).toBe(3);
    expect(result.summaries[0]!.counts).toEqual({for:1,against:0,abstentions:0,split:1,zero:1});
    expect(result.summaries[1]!.counts).toEqual({for:0,against:1,abstentions:2,split:0,zero:0});
    expect(result.rows[2]!.positions[1]!.kind).toBe('missing');
    expect(result.rows[4]!.positions[0]!.tallies?.against).toBeNull();
  });
  it('no fusiona recuentos ambiguos ni infiere abstención de la inexistencia del grupo', () => {
    const duplicate = vote('6',[group('Popular',1,0,0),group('Popular',0,1,0)]);
    expect(groupPosition(duplicate,'grupo:popular').kind).toBe('missing');
    expect(groupPosition(votes[0]!,'grupo:mixto').kind).toBe('missing');
  });
});

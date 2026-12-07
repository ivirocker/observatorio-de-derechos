import { describe, expect, it } from 'vitest';
import type { CongressVote } from '../../src/data/congress-votes';
import { compareCongressGroups, comparisonGroups, groupPosition, groupsDisagree } from '../../src/data/group-comparison';

const group = (label: string, a: number | null, b: number | null, c: number | null) => ({ id: label, label, tallies: { for: a, against: b, abstentions: c } });
const vote = (id: string, groups: CongressVote['groups']) => ({ id, groups, date: '2025-01-01' } as CongressVote);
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
    expect(result.eligibleCount).toBe(3);
    expect(result.summaries[0]!.counts).toEqual({for:1,against:0,abstentions:0,split:1,zero:1});
    expect(result.summaries[1]!.counts).toEqual({for:0,against:1,abstentions:2,split:0,zero:0});
    expect(result.rows[2]!.positions[1]!.kind).toBe('missing');
    expect(result.rows[4]!.positions[0]!.tallies?.against).toBeNull();
  });
  it('excluye los votos sin grupo identificado sin modificar los recuentos de origen', () => {
    const unidentified = group('Grupo sin identificar',0,2,0);
    const v = vote('with-unattributed',[group('Popular',10,0,0),unidentified]);
    const options = comparisonGroups([v]);
    expect(options.map(({label})=>label)).toEqual(['Popular (PP)']);
    const result = compareCongressGroups([v],[options[0]!,{key:'grupo:grupo sin identificar',label:unidentified.label}]);
    expect(result.eligibleCount).toBe(0);
    expect(result.disagreementCount).toBe(0);
    expect(result.rows[0]!.positions).toHaveLength(1);
    expect(result.rows[0]!.vote.groups[1]).toEqual(unidentified);
  });
  it('avisa de los grupos sin recuento completo en los actos filtrados, aunque se oculten las coincidencias', () => {
    const allOptions = comparisonGroups([...votes,vote('extra',[group('Ciudadanos',1,0,0)])]);
    const result = compareCongressGroups(votes,allOptions,true);
    expect(result.rows).toHaveLength(0);
    expect(result.groupsWithoutCompleteCounts.map(({label})=>label)).toEqual(['Ciudadanos (Cs)']);
    expect(compareCongressGroups([],allOptions).groupsWithoutCompleteCounts).toEqual([]);
  });
  it('mantiene los denominadores por año y por grupo aunque se muestren solo discrepancias', () => {
    const dated = votes.map((vote, index) => ({...vote, date: index < 3 ? '2024-01-01' : '2025-01-01'}));
    const groups = comparisonGroups(dated);
    const result = compareCongressGroups(dated, groups, true);
    expect(result.coverageByYear).toEqual([
      {year:'2025', total:2, comparable:1}, {year:'2024', total:3, comparable:2},
    ]);
    expect(result.summaries.map(group => group.complete)).toEqual([4,4]);
    expect(result.commonCount).toBe(2);
    expect(result.coverageByYear).toEqual(compareCongressGroups(dated, groups).coverageByYear);
  });
  it('no fusiona recuentos ambiguos ni infiere abstención de la inexistencia del grupo', () => {
    const duplicate = vote('6',[group('Popular',1,0,0),group('Popular',0,1,0)]);
    expect(groupPosition(duplicate,'grupo:popular').kind).toBe('missing');
    expect(groupPosition(votes[0]!,'grupo:mixto').kind).toBe('missing');
  });
});

describe('discrepancias documentadas', () => {
  const row = (a: [number|null,number|null,number|null], b: [number|null,number|null,number|null]) => vote('test',[group('Popular',...a),group('Socialista',...b)]);
  const disagree = (v: CongressVote) => groupsDisagree([groupPosition(v,'grupo:popular'),groupPosition(v,'grupo:socialista')]);
  it('distingue sentidos diferentes, incluso si ambos grupos están divididos', () => {
    expect(disagree(row([10,0,0],[0,8,0]))).toBe(true);
    expect(disagree(row([10,0,0],[0,0,8]))).toBe(true);
    expect(disagree(row([3,1,0],[3,0,1]))).toBe(true);
    expect(disagree(row([3,1,0],[8,1,0]))).toBe(false);
    expect(disagree(row([10,0,0],[8,0,0]))).toBe(false);
  });
  it('no confunde ausencia, cero o distinta cantidad con discrepancia', () => {
    expect(disagree(row([10,0,0],[0,null,0]))).toBe(false);
    expect(disagree(row([10,0,0],[0,0,0]))).toBe(false);
    expect(disagree(vote('absent',[group('Popular',10,0,0)]))).toBe(false);
  });
  it('filtra matriz y resumen sobre la misma selección', () => {
    const votes = [row([10,0,0],[0,8,0]),row([3,0,0],[1,0,0]),row([1,null,0],[0,5,0])];
    const result = compareCongressGroups(votes,comparisonGroups(votes),true);
    expect(result.totalCount).toBe(3);
    expect(result.disagreementCount).toBe(1);
    expect(result.rows).toHaveLength(1);
    expect(result.commonCount).toBe(1);
    expect(result.eligibleCount).toBe(2);
    expect(result.eligibleCount).toBe(compareCongressGroups(votes,comparisonGroups(votes)).eligibleCount);
    expect(result.summaries[0]!.counts.for).toBe(1);
    expect(result.summaries[1]!.counts.against).toBe(1);
  });
});

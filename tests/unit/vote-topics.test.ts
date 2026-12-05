import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { classifyVoteTopics } from '../../shared/model/classify-vote-topics.ts';
import { isVoteTopic } from '../../shared/model/vote-topics.ts';
import { reviewedVoteTopics } from '../../shared/model/reviewed-vote-topics.ts';
import { congressSourceKey, parseCongressYear } from '../../shared/data/congress-register.ts';
import { congressVotes } from '../../src/data/congress-votes';

describe('temas de votaciones del Congreso', () => {
  it('cubre el registro histórico y todas las fichas que genera', () => {
    const records = Array.from({ length: 7 }, (_, index) => String(2020 + index)).flatMap(year =>
      parseCongressYear(JSON.parse(readFileSync('public/data/congress/' + year + '.json', 'utf8')), year));
    const votes = congressVotes([], undefined, records);
    expect(votes.length).toBeGreaterThan(0);
    for (const vote of votes) {
      expect(vote.topics.length).toBeGreaterThan(0);
      expect(vote.topics.every(isVoteTopic)).toBe(true);
      expect(new Set(vote.topics).size).toBe(vote.topics.length);
    }
    for (const record of records) {
      const key = congressSourceKey(record.url)?.id;
      if (key && reviewedVoteTopics[key]) expect(classifyVoteTopics({ identities: [key], title: record.title })).toEqual(reviewedVoteTopics[key]);
    }
  });
  it('clasifica futuras iniciativas sin necesidad de una revisión manual previa', () => {
    expect(classifyVoteTopics({ identities: [], title: 'Revalorización de las pensiones' })).toEqual(['pensiones']);
    expect(classifyVoteTopics({ identities: [], title: 'Cotización de trabajadores autónomos' })).toContain('autonomos');
    expect(classifyVoteTopics({ identities: [], title: 'Subsidio por desempleo y conciliación' })).toEqual(expect.arrayContaining(['proteccion-social','familia-y-conciliacion']));
    expect(classifyVoteTopics({ identities: [], title: 'Votación del punto 3' })).toEqual(['pendiente']);
    expect(classifyVoteTopics({ identities: [], title: 'Votación del punto 3', documentedCategories: ['vivienda'] })).toEqual(['vivienda']);
    expect(classifyVoteTopics({ identities: [], title: 'Grupo Parlamentario Confederal de Unidas Podemos' })).toEqual(['pendiente']);
  });
});

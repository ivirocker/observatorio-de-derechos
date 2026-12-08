import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';
import { citizenVoteTitle } from '../../src/data/citizen-vote-title';

it('distingue cuatro actos del mismo expediente, sin utilizar el nombre del proyecto como titular ciudadano de todos', async () => {
  const read = (path: string) => readFile(new URL('../../public/data/' + path, import.meta.url), 'utf8');
  const [catalog, register, inventory] = await Promise.all([
    readCatalog(async path => JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read),
  ]);
  const {votes} = publicCongressVotes(catalog.release.changes, inventory, register.votes, catalog.release.evidence);
  const known = [
    ['20', 'definición de sordoceguera', 'approved', 164, 150, 33],
    ['21', 'pruebas de empleo público', 'rejected', 143, 157, 47],
    ['23', 'itinerarios educativos con apoyos', 'rejected', 138, 169, 40],
    ['24', 'baños adaptados para personas con ostomía', 'approved', 196, 145, 6],
  ] as const;
  const official = new Set<string>();
  const editorial = new Set<string>();
  for (const [number, label, outcome, forCount, against, abstentions] of known) {
    const id = 'congreso-15-20260916-s198-v' + number;
    const vote = votes.find(candidate => candidate.identity === id);
    if (!vote) throw new Error('Falta la votación ' + id);
    expect(vote.dossier).toBe('121/000064');
    expect(vote.outcome).toBe(outcome);
    expect(vote.tallies).toEqual({for:forCount, against, abstentions});
    expect(vote.title).toMatch(/^Proyecto de Ley/);
    const title = citizenVoteTitle(vote);
    expect(title).toContain(label);
    expect(title.length).toBeLessThan(75);
    official.add(vote.title);
    editorial.add(title);
  }
  expect(official.size).toBe(1);
  expect(editorial.size).toBe(4);
});

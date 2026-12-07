import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';
import { reviewedDossierPilotStatus } from '../../src/data/legal-dossier-pilot';
import { readableSourceUrl } from '../../src/data/readable-sources';
import { validSearchValue } from '../../src/data/search-criteria';
import { voteLegalStatus } from '../../src/data/vote-legal-status';

const read = (path: string) => readFile(new URL('../../public/data/'+path,import.meta.url), 'utf8');
it('vincula el los dos lotes de 20 expedientes a 25 actos distintos sin alterar su resultado', async () => {
  const [catalog, register, inventory] = await Promise.all([readCatalog(async path=>JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read)]);
  const {votes} = publicCongressVotes(catalog.release.changes,inventory,register.votes,catalog.release.evidence);
  const candidates = votes.flatMap(vote=>{
    const checked=reviewedDossierPilotStatus(vote);
    if(!checked)return [];
    const snapshots = JSON.stringify([vote.outcome,vote.tallies,vote.groups]);
    expect(voteLegalStatus(vote,inventory,catalog),vote.id).toEqual([checked]);
    expect(JSON.stringify([vote.outcome,vote.tallies,vote.groups]),vote.id).toEqual(snapshots);
    expect(checked.sources.every(url=>readableSourceUrl(url) && /^(?:www\.)?(?:boe\.es|congreso\.es)$/.test(new URL(url).hostname)),vote.id).toBe(true);
    expect(checked.reviewedOn).toBe('2026-12-07');
    expect(checked.dates.length).toBeGreaterThan(0);
    expect(reviewedDossierPilotStatus({...vote,legislature:vote.legislature==='XV'?'XIV':'XV'})).toBeUndefined();
    expect(reviewedDossierPilotStatus({...vote,dossier:'999/999999'})).toBeUndefined();
    return [{vote,checked}];
  });
  expect(candidates).toHaveLength(25);
  expect(new Set(candidates.map(({vote})=>vote.legislature+':'+vote.dossier)).size).toBe(20);
  expect(candidates.filter(({checked})=>checked.status==='lapsed')).toHaveLength(7);
  expect(candidates.filter(({checked})=>checked.status==='scope-documented')).toHaveLength(13);
  expect(candidates.filter(({checked})=>checked.status==='rejected')).toHaveLength(2);
  expect(candidates.filter(({checked})=>checked.status==='expired')).toHaveLength(3);
  const earlier = candidates.find(({vote})=>vote.identity==='congreso-15-20260929-s201-v2')!;
  expect(earlier.vote.outcome).toBe('approved');
  expect(earlier.checked.status).toBe('lapsed');
  expect(earlier.checked.dates[0]).toEqual({label:'Caducidad por disolución',date:'2026-10-06'});
  expect(votes.filter(vote=>voteLegalStatus(vote,inventory,catalog).every(item=>item.status==='unknown')).map(vote=>vote.identity)).toEqual([
    'congreso-15-20260923-s200-v10','congreso-15-20260922-s199-v2','congreso-15-20260922-s199-v1',
    'congreso-15-20260210-s157-v1','congreso-15-20260127-s156-v2','congreso-15-20250212-s91-v12',
  ]);
  const euthanasia = candidates.filter(({vote})=>vote.dossier==='122/000020');
  expect(euthanasia.map(({checked})=>checked.dates[0]?.label)).toEqual(['Votación del bloque de enmiendas','Toma en consideración']);
  expect(euthanasia.every(({checked})=>checked.status==='scope-documented')).toBe(true);
  expect(validSearchValue('legal','scope-documented')).toBe(true);
});

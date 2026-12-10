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
import { relatedCitizenVotes } from '../../src/data/related-vote-context';

const read = (path: string) => readFile(new URL('../../public/data/'+path,import.meta.url), 'utf8');
it('vincula el los tres lotes de 26 expedientes a 31 actos distintos sin alterar su resultado', async () => {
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
  expect(candidates).toHaveLength(31);
  expect(new Set(candidates.map(({vote})=>vote.legislature+':'+vote.dossier)).size).toBe(26);
  expect(candidates.filter(({checked})=>checked.status==='lapsed')).toHaveLength(9);
  expect(candidates.filter(({checked})=>checked.status==='scope-documented')).toHaveLength(17);
  expect(candidates.filter(({checked})=>checked.status==='rejected')).toHaveLength(2);
  expect(candidates.filter(({checked})=>checked.status==='expired')).toHaveLength(3);
  const earlier = candidates.find(({vote})=>vote.identity==='congreso-15-20260929-s201-v2')!;
  expect(earlier.vote.outcome).toBe('approved');
  expect(earlier.checked.status).toBe('lapsed');
  expect(earlier.checked.dates[0]).toEqual({label:'Caducidad por disolución',date:'2026-10-06',source:'https://www.boe.es/eli/es/rd/2026/10/05/806'});
  const additions = new Set(["congreso-15-20260930-s202-v12","congreso-15-20260930-s202-v15","congreso-15-20260916-s198-v17","congreso-15-20260916-s198-v20","congreso-15-20260916-s198-v21","congreso-15-20260916-s198-v23","congreso-15-20260916-s198-v24","congreso-15-20260915-s197-v2","congreso-15-20260910-s196-v3","congreso-15-20260910-s196-v16"]);
  // PM09-02: single documented admission after PR113, not a change to the historical dossier batches.
  expect(votes).toHaveLength(73);
  expect(votes.filter(vote=>vote.identity==='congreso-14-20210128-s70-v3')).toHaveLength(1);
  expect(votes.some(vote=>vote.identity==='congreso-14-20210128-s70-v4')).toBe(false);
  const batch2 = new Set(["congreso-15-20260916-s198-v16","congreso-15-20260916-s198-v37","congreso-15-20260916-s198-v38","congreso-15-20260916-s198-v39","congreso-15-20260916-s198-v41","congreso-15-20260916-s198-v43","congreso-15-20260916-s198-v44","congreso-15-20260916-s198-v45","congreso-15-20260916-s198-v52","congreso-15-20260916-s198-v53"]);
  expect(votes.filter(vote=>batch2.has(vote.identity ?? vote.id))).toHaveLength(10);
  for(const [a,b] of [["congreso-15-20260916-s198-v38","congreso-15-20260916-s198-v41"],["congreso-15-20260916-s198-v44","congreso-15-20260916-s198-v45"]]) {
    const left=votes.find(vote=>vote.identity===a)!;
    const right=votes.find(vote=>vote.identity===b)!;
    expect(relatedCitizenVotes(left,votes).map(link=>link.id)).toContain(right.id);
    expect(relatedCitizenVotes(right,votes).map(link=>link.id)).toContain(left.id);
  }
  expect(votes.filter(vote=>additions.has(vote.identity ?? vote.id))).toHaveLength(10);
  expect(new Set(votes.map(vote=>vote.identity ?? vote.id)).size).toBe(votes.length);
  const previous = votes.find(vote=>vote.identity==='congreso-14-20230214-s234-v2')!;
  const current = votes.find(vote=>vote.identity==='congreso-15-20260910-s196-v3')!;
  expect(relatedCitizenVotes(previous,votes).map(link=>link.id)).toContain(current.id);
  expect(relatedCitizenVotes(current,votes).map(link=>link.id)).toContain(previous.id);
  for(const vote of votes) {
    const links=relatedCitizenVotes(vote,votes);
    expect(new Set(links.map(link=>link.id)).size).toBe(links.length);
    expect(links.every(link=>link.id!==vote.id && votes.some(target=>target.id===link.id) && link.evidence.every(url=>Boolean(readableSourceUrl(url))))).toBe(true);
  }
  expect(votes.filter(vote=>voteLegalStatus(vote,inventory,catalog).every(item=>item.status==='unknown'))).toHaveLength(0);
  const family = candidates.find(({vote})=>vote.dossier==='122/000247')!;
  expect(family.checked.status).toBe('lapsed');
  const formentera = candidates.find(({vote})=>vote.dossier==='101/000002')!;
  expect(formentera.checked.dates).toContainEqual({label:'Fecha de las elecciones convocadas',date:'2026-11-29',source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20742'});
  expect(formentera.checked.sources.some(source=>source.includes('BOE-A-2026-20742'))).toBe(true);
  const euthanasia = candidates.filter(({vote})=>vote.dossier==='122/000020');
  expect(euthanasia.map(({checked})=>checked.dates[0]?.label)).toEqual(['Votación del bloque de enmiendas','Toma en consideración']);
  expect(euthanasia.every(({checked})=>checked.status==='scope-documented')).toBe(true);
  expect(validSearchValue('legal','scope-documented')).toBe(true);
});

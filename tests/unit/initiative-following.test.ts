import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { congressVotes } from '../../src/data/congress-votes';
import { followTarget } from '../../src/data/initiative-following';
import { followedActivity, rankedFollowedActivities } from '../../src/data/followed-initiative-activity';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';

const inventory=JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json','utf8')) as ParliamentaryInventory;
const votes=congressVotes([],inventory,[]);
const jornada=votes.find(vote=>vote.id==='congreso-xv-130-10')!;
const decree=votes.find(vote=>vote.id==='congreso-xiv-196-2')!;
const proceeding=votes.find(vote=>vote.id==='congreso-xiv-196-3')!;

it('distingue el expediente acreditado del decreto y el trámite de su proyecto',()=>{
  expect(followTarget(jornada,inventory.initiatives)).toMatchObject({kind:'dossier',legislature:'XV',dossier:'121/000058'});
  expect(followTarget(decree,inventory.initiatives)).toMatchObject({kind:'dossier',dossier:'130/000085'});
  expect(followTarget(proceeding,inventory.initiatives)).toMatchObject({kind:'dossier',dossier:'121/000119'});
  expect(followTarget(proceeding)).toMatchObject({kind:'vote'});
});

it('solo muestra hechos posteriores del expediente exacto y no confunde temas, legislaturas ni actos sin expediente',()=>{
  if(!('inventory' in jornada.record))throw new Error('Falta el acto de referencia');
  const record = jornada.record.inventory;
  const later=(id:string,dossier:string|undefined,legislature='XV')=>({...jornada,id,identity:id,aliases:[],initiativeIds:[],
    date:'2025-10-12',dossier,legislature,sourceUrls:[],record:{inventory:{...record,id,dossier:dossier??null,legislature,initiativeIds:[]}}});
  const same=later('misma-iniciativa','121/000058');
  const otherDossier=later('otro-expediente','121/000059');
  const otherLeg=later('otra-legislatura','121/000058','XIV');
  const ambiguous=later('sin-expediente',undefined);
  const sameDay={...later('misma-fecha','121/000058'),date:jornada.date};
  const manual=[jornada,same,otherDossier,otherLeg,ambiguous,sameDay];
  expect(followedActivity(followTarget(jornada,inventory.initiatives),manual,'2026-12-07',undefined,inventory).events.map(item=>item.voteId)).toEqual([same.id]);
  expect(followedActivity(followTarget(ambiguous),manual,'2026-12-07').events).toEqual([]);
});

it('muestra la publicación oficial con fecha posterior y no presenta el BOE previo como novedad',()=>{
  const row=inventory.initiatives.find(item=>item.dossier==='130/000085')!;
  const next={...inventory,initiatives:inventory.initiatives.map(item=>item===row ? {...row,publication:{...row.publication,date:'2022-08-26'}} : item)};
  const target=followTarget(decree,next.initiatives);
  expect(followedActivity(target,votes,'2026-12-07',undefined,inventory).events).toEqual([]);
  expect(followedActivity(target,votes,'2026-12-07',undefined,next).events).toMatchObject([{kind:'legal',milestone:'Publicación en el BOE',date:'2022-08-26',sources:['https://www.boe.es/buscar/doc.php?id=BOE-A-2022-12482']}]);
});

it('prioriza seguimientos por el último hecho posterior; no reordena las preferencias guardadas ni inventa la hora',()=>{
  if(!('inventory' in jornada.record))throw new Error('Falta el acto de referencia');
  const record=jornada.record.inventory;
  const vote=(id:string,dossier:string,date:string)=>({...jornada,id,identity:id,aliases:[],initiativeIds:[],date,dossier,sourceUrls:[],
    record:{inventory:{...record,id,dossier,initiativeIds:[],verification:{...record.verification,status:'verified' as const}}}});
  const older=vote('ancla-anterior','121/100001','2025-01-01');
  const newer=vote('ancla-reciente','121/100002','2025-01-01');
  const tied=vote('ancla-empate','121/100003','2025-01-01');
  const saved=[jornada,older,tied,newer].map(item=>followTarget(item,inventory.initiatives));
  const ranked=rankedFollowedActivities(saved,[jornada,older,tied,newer,
    vote('acto-antiguo','121/100001','2025-10-12'),vote('acto-futuro','121/100001','2027-01-01'),
    vote('acto-reciente','121/100002','2025-11-12'),vote('acto-empatado','121/100003','2025-11-12'),
  ],'2026-12-07',undefined,inventory);
  expect(ranked.map(({item,events})=>[item.voteId,events[0]?.date])).toEqual([
    [tied.id,'2025-11-12'],[newer.id,'2025-11-12'],[older.id,'2025-10-12'],[saved[0]!.voteId,undefined],
  ]);
  expect(saved.slice(1).map(item=>item.voteId)).toEqual([older.id,tied.id,newer.id]);
});

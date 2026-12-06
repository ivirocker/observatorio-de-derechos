import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { parseCongressYear,congressSourceKey } from '../../shared/data/congress-register.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';
import { reviewedReadingAids,voteReadingAid } from '../../src/data/vote-reading-aids';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { readableSourceUrl } from '../../src/data/readable-sources';

it('las 48 lecturas del corte tienen un contenido concreto, límites y fuentes legibles; informa del estado documental actual',async()=>{
 const catalog=await readCatalog(async path=>JSON.parse(readFileSync('public/data/'+path,'utf8')));
 const rows=Array.from({length:7},(_,i)=>String(2020+i)).flatMap(year=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
 const inventory=JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json','utf8')) as ParliamentaryInventory;
 const selection=publicCongressVotes(catalog.release.changes,inventory,rows,catalog.release.evidence);
 const {votes}=selection;
 expect(Object.keys(reviewedReadingAids)).toHaveLength(48);
 for(const [id,dossier,fragment] of [
   ['congreso-xv-s148-v006-dependencia','130/000025','9.859'],
   ['congreso-xv-eficiencia-justicia-exp-121-000016','121/000016','reglas transitorias'],
   ['voto-congreso-2024-01-18-articulo-49','100/000001','mujeres y menores'],
   ['congreso-xiv-rdl-32-2021-convalidacion','130/000072','seis meses'],
   ['congreso-xiv-imv-convalidacion-2020','130/000021','cuantías de 2020'],
   ['congreso-14-20230214-s234-v1','122/000266','no modificó'],
 ] as const){
   const vote=votes.find(v=>v.id===id||v.identity===id||v.aliases.includes(id));
   expect(vote,id).toBeDefined();
   expect(vote!.dossier,id).toBe(dossier);
   const aid=voteReadingAid(vote!,voteLegalStatus(vote!,inventory,catalog));
   expect(aid?.limit,id).toContain(fragment);
   expect(aid?.sources.some(url=>new URL(url).hostname.endsWith('congreso.es')),id).toBe(true);
 }
 for(const id of ['congreso-15-20260922-s199-v1','congreso-15-20260922-s199-v2']) {
   const vote=votes.find(v=>v.identity===id||v.id===id);
   expect(vote,id).toBeDefined();
   expect(voteReadingAid(vote!,voteLegalStatus(vote!,inventory,catalog))?.limit,id).toMatch(/no cambió|no concede/);
 }
 for(const [id,dossier,outcome,fragment] of [
   ['congreso-14-20210128-s70-v5','130/000036','approved','31 de enero de 2021'],
   ['congreso-14-20230207-s231-v2','122/000110','rejected','no amplió el plazo'],
   ['congreso-15-20240110-s15-v1','130/000001','approved','Falta cotejar la vigencia de los restantes bloques'],
 ] as const){
   const vote=votes.find(v=>v.identity===id||v.id===id);
   expect(vote,id).toBeDefined();
   expect(vote!.dossier,id).toBe(dossier);
   expect(vote!.outcome,id).toBe(outcome);
   expect(vote!.explanation?.fact?.consequence,id).toContain(fragment);
   const aid=voteReadingAid(vote!,voteLegalStatus(vote!,inventory,catalog));
   expect(aid,id).toBeDefined();
   expect(aid!.sources.length,id).toBeGreaterThan(0);
 }
 const justice=votes.find(v=>v.identity==='congreso-15-20240110-s15-v1')?.explanation?.fact;
 expect(justice?.consequence).toContain('pero no el artículo 59');
 expect(justice?.consequence).toContain('80 % hasta 250 euros');
 expect(justice?.consequence).toContain('45 % sobre el exceso');
 expect(justice?.contentPending).toBe(true);
 expect(justice?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2025-76#df-29');
 const rent=votes.find(v=>v.identity==='congreso-14-20210128-s70-v5')?.explanation?.fact;
 expect(rent?.consequence).toContain('siete días hábiles');
 expect(rent?.consequence).toContain('85 %');
 expect(rent?.consequence).toContain('75 %');
 expect(rent?.consequence).toContain('era del 5 % antes del decreto, al 20 % o 35 %');
 expect(rent?.consequence).toContain('No eran rebajas generales de tipos impositivos');
 expect(rent?.consequence).toContain('la rebaja voluntaria de alquiler de enero a marzo');
 expect(rent?.sources).toContain('https://www.boe.es/buscar/doc.php?id=BOE-A-2019-17252');
 const parks=votes.find(v=>v.identity==='congreso-14-20230207-s231-v2')?.explanation?.fact;
 expect(parks?.consequence).toContain('5 de diciembre de 2020');
 expect(parks?.proposal).toContain('ya estaban previstos en la ley');
 expect(parks?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2014-12588#daseptima');
 // All nineteen non-material acts added by acquisition 3597fa2 must remain excluded.
 const excludedIds=['congreso-14-20200220-s10-v2','congreso-14-20210128-s70-v4','congreso-14-20210128-s70-v6','congreso-14-20220203-s149-v7','congreso-14-20220203-s149-v8','congreso-15-20240110-s15-v2',...Array.from({length:13},(_,i)=>'congreso-15-20260916-s198-v'+(i+1))];
 for(const id of excludedIds){
   expect(rows.some(row=>congressSourceKey(row.url)?.id===id),id).toBe(true);
   expect(votes.some(v=>v.identity===id||v.id===id||v.aliases.includes(id)),id).toBe(false);
   expect(selection.excluded.get(id)?.state,id).toBe('excluded');
 }
 expect(justice?.consequence).toContain('155 euros en 2023 y de 200 euros en 2024');
 expect(justice?.consequence).toContain('de cuatro a tres ejercicios');
 expect(justice?.sources).toContain('https://www.boe.es/buscar/act.php?id=BOE-A-2002-25039&p=20200506&tn=1#a19');
 for(const [id,aid] of Object.entries(reviewedReadingAids)){
   expect(aid.point.length,id).toBeGreaterThan(35);
   expect(aid.limit.length,id).toBeGreaterThan(35);
   if(aid.metric)expect(aid.metric.label.length,id).toBeGreaterThan(10);
   for(const event of aid.milestones??[])expect(readableSourceUrl(event.source)).toBe(event.source);
 }
 let individuallyReviewed=0,formal=0,legalKnown=0,partial=0;
 for(const vote of votes){
   const legal=voteLegalStatus(vote,inventory,catalog);
   const aid=voteReadingAid(vote,legal);
   if(aid){individuallyReviewed++;expect(aid.sources.length,vote.id).toBeGreaterThan(0);}
   if(vote.outcome!=='unknown')formal++;
   if(legal.every(item=>item.status!=='unknown'))legalKnown++;
   if(citizenVoteSummary(vote,inventory.initiatives).verification.level!=='documented')partial++;
 }
 console.log('Estado fichas: '+JSON.stringify({total:votes.length,individuallyReviewed,formal,legalKnown,partial}));
 // This baseline can grow through automated ingestion, without requiring an editorial review for every new row.
 for(const id of ['congreso-15-20260929-s201-v1','congreso-15-20260929-s201-v2','congreso-15-20260923-s200-v10','congreso-15-20260210-s157-v1']){
   const vote=votes.find(v=>v.identity===id||v.id===id);
   if(vote){expect(vote.outcome,id).toBe('approved');expect(voteReadingAid(vote,voteLegalStatus(vote,inventory,catalog))).toBeDefined();}
 }
});

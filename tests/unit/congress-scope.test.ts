import { readFileSync } from 'node:fs';
import { describe,it,expect } from 'vitest';
import { registerScope,reviewedScope } from '../../shared/data/congress-scope.ts';
import { parseCongressYear,type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { congressVotes,publicCongressVotes } from '../../src/data/congress-votes';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { buildNews } from '../../src/data/news';
import { compareCongressGroups } from '../../src/data/group-comparison';
const rows=Array.from({length:7},(_,i)=>String(2020+i)).flatMap(year=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
const inventory=JSON.parse(readFileSync('public/data/parliamentary/2026-12-04.3.json','utf8')) as ParliamentaryInventory;
const raw=congressVotes([],inventory,rows);
const selection=publicCongressVotes([],inventory,rows);
describe('alcance material del Observatorio',()=>{
  it('conserva el registro bruto, clasifica cada acto una vez y excluye todos sus alias',()=>{
    expect(selection.counts.included+selection.counts.excluded+selection.counts.pending).toBe(raw.length);
    expect(selection.counts.included).toBe(selection.votes.length);
    expect(selection.counts.excluded).toBeGreaterThan(0);
    expect(selection.counts.pending).toBeGreaterThan(0);
    expect(selection.excluded.get('congreso-xiv-196-3')?.state).toBe('excluded');
    expect(selection.excluded.get('congreso-14-20220825-s196-v3')?.state).toBe('excluded');
    expect(selection.excluded.get('congreso-xv-91-3')?.state).toBe('excluded');
    expect(selection.votes.some(v=>v.id==='congreso-xv-130-10')).toBe(true);
    expect(selection.votes.some(v=>v.id==='congreso-xiv-196-2')).toBe(true);
    expect(selection.votes.some(v=>v.identity==='congreso-15-20260930-s202-v15')).toBe(true);
    expect(selection.excluded.get('congreso-15-20260916-s198-v19')?.state).toBe('pending');
    expect(raw.some(v=>v.id==='congreso-xv-91-3')).toBe(true);
    for(const vote of selection.votes) for(const id of [vote.id,...vote.aliases])expect(selection.excluded.has(id)).toBe(false);
  });
  it('no publica un cambio por su tema, su mayoría o una moción no vinculante',()=>{
    const base=rows.find(row=>row.heading?.startsWith('Convalidación'))!;
    const make=(subject:string,heading:string,subsection:string[]=[]):CongressRegisterVote=>({...base,url:base.url.replace(/Votacion\d+/,'Votacion999'),subject,heading,subsection});
    expect(registerScope(make('Moción consecuencia de interpelación urgente sobre pensiones','Mociones consecuencia de interpelaciones urgentes')).state).toBe('excluded');
    expect(registerScope(make('Tramitación como Proyecto de Ley por urgencia del Real Decreto-ley de revalorización de pensiones','Convalidación o derogación de Reales Decretos-leyes')).state).toBe('excluded');
    expect(registerScope(make('Real Decreto-ley 99/2026, de revalorización de pensiones','Convalidación o derogación de Reales Decretos-leyes')).state).toBe('included');
    expect(registerScope(make('Proyecto de Ley de medidas sobre pensiones','Dictámenes de Comisiones sobre iniciativas legislativas',['Enmienda 1.'])).state).toBe('pending');
    expect(registerScope(make('Real Decreto-ley 99/2026, de medidas urgentes','Convalidación o derogación de Reales Decretos-leyes')).state).toBe('pending');
  });
  it('registra una razón editorial para cada caso revisado y conserva resultados favorables y desfavorables',()=>{
    expect(Object.values(reviewedScope).every(entry=>entry.reason.length>15)).toBe(true);
    expect(selection.votes.some(v=>v.outcome==='approved')).toBe(true);
    expect(selection.votes.some(v=>v.outcome==='rejected')).toBe(true);
    expect(selection.votes.some(v=>v.identity==='congreso-14-20230518-s262-v2')).toBe(true);
    expect(selection.excluded.get('congreso-14-20230518-s262-v5')?.state).toBe('pending');
  });
  it('las noticias y comparaciones solo reciben actos de la selección pública',()=>{
    const news=buildNews({votes:selection.votes,register:rows,inventory,today:'2026-12-05',days:3650});
    for(const item of news)if(item.voteId)expect(selection.excluded.has(item.voteId)).toBe(false);
    const compare=compareCongressGroups(selection.votes,[{key:'grupo:popular',label:'Popular (PP)'},{key:'grupo:socialista',label:'Socialista (PSOE)'}]);
    for(const item of compare.rows)expect(selection.excluded.has(item.vote.id)).toBe(false);
  });
});

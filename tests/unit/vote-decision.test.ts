import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { reviewedCongressFact } from '../../shared/data/reviewed-congress-facts.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { congressSourceKey, parseCongressYear } from '../../shared/data/congress-register.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';
import { isProjectReturn, voteDecision } from '../../src/data/vote-decision';
import { citizenVoteSummary } from '../../src/data/citizen-vote-summary';
import { voteLegalStatus } from '../../src/data/vote-legal-status';

it('audita todas las fichas del catálogo público y conserva los resultados formales', async () => {
  const catalog=await readCatalog(async path=>JSON.parse(readFileSync('public/data/'+path,'utf8')));
  const rows=Array.from({length:7},(_,i)=>String(2020+i)).flatMap(year=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
  const index=JSON.parse(readFileSync('public/data/parliamentary/index.json','utf8'));
  const inventory=JSON.parse(readFileSync('public/data/parliamentary/'+index.dataVersion+'.json','utf8')) as ParliamentaryInventory;
  const {votes}=publicCongressVotes(catalog.release.changes,inventory,rows,catalog.release.evidence);
  const returns=[];
  for(const vote of votes) {
    const formal=vote.outcome;
    const decision=voteDecision(vote);
    const summary=citizenVoteSummary(vote,inventory.initiatives);
    expect(summary.outcome.length,vote.id).toBeGreaterThan(0);
    if(isProjectReturn(vote)) {
      returns.push({id:vote.id,formal,classification:decision.outcome});
      if(formal==='approved') {
        expect(decision.outcome,vote.id).toBe('rejected');
        expect(decision.label,vote.id).toBe('Proyecto rechazado');
        expect(summary.consequence).toContain('proyecto quedó rechazado');
      } else if(formal==='rejected') {
        expect(decision.outcome,vote.id).toBe('continues');
        expect(summary.consequence).toContain('Esta votación no lo convirtió en ley');
      } else expect(decision.outcome).toBe(formal);
      expect(voteDecision({...vote,outcome:'unknown'}).outcome).toBe('unknown');
    } else {
      expect(decision.outcome,vote.id).toBe(formal);
      expect(decision.formalLabel,vote.id).toBeUndefined();
    }
    expect(vote.outcome).toBe(formal);
  }
  const jornada=votes.find(v=>v.aliases.includes('congreso-xv-130-10'))!;
  const violencia=votes.find(v=>v.identity==='congreso-15-20260930-s202-v10')!;
  expect(voteDecision(jornada).outcome).toBe('rejected');
  expect(jornada.outcome).toBe('approved');
  expect(voteLegalStatus(jornada,inventory,catalog).some(item=>item.status==='rejected')).toBe(true);
  expect(voteDecision(violencia).outcome).toBe('continues');
  expect(violencia.outcome).toBe('rejected');
  console.log('Auditoría de decisiones: '+JSON.stringify({total:votes.length,returns}));
});

it('admite propuestas materiales nuevas sin convertir sus trámites en leyes', () => {
  const rows = ['2023','2026'].flatMap(year => parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
  for (const id of ['congreso-14-20230214-s234-v1','congreso-15-20260922-s199-v2']) {
    const row = rows.find(item => congressSourceKey(item.url)?.id === id);
    expect(row, id).toBeDefined();
    expect(registerScope(row!).state, id).toBe('included');
    expect(registerScope({...row!,heading:'Proposiciones no de Ley.'}).state,id).toBe('excluded');
    expect(registerScope({...row!,subject:'Tramitación como proyecto de ley '+row!.subject}).state,id).toBe('excluded');
  }
});

it('contrasta los tres actos nuevos y no inventa una ley vigente',()=>{
  const rows=['2023','2026'].flatMap(year=>parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year));
  for (const [id,outcome] of [['congreso-14-20230214-s234-v1','rejected'],['congreso-15-20260922-s199-v1','approved'],['congreso-15-20260922-s199-v2','approved']]) {
    const row=rows.find(item=>congressSourceKey(item.url)?.id===id)!;
    expect(registerScope(row).state).toBe('included');
    const fact=reviewedCongressFact(row);
    expect(fact?.outcome).toBe(outcome);
    expect(fact?.law).toBeUndefined();
    expect(reviewedCongressFact({...row,tallies:{...row.tallies,for:0}})).toBeUndefined();
  }
});

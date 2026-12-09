import { readFileSync } from 'node:fs';
import { expect,test } from 'vitest';
import { congressSourceKey, parseCongressYear } from '../../shared/data/congress-register.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { reviewedCongressFact } from '../../shared/data/reviewed-congress-facts.ts';
import { readableSourceUrl } from '../../src/data/readable-sources';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { relatedCitizenVotes } from '../../src/data/related-vote-context';
import { publicCongressVotes } from '../../src/data/congress-votes';

const receipts = [
  ['congreso-15-20260930-s202-v12','110/000082','internacional',[272,4,63],'approved'],
  ['congreso-15-20260930-s202-v15','110/000085','infancia',[301,33,12],'approved'],
  ['congreso-15-20260916-s198-v17','130/000053','autonomos',[304,33,7],'approved'],
  ['congreso-15-20260916-s198-v20','121/000064','igualdad-y-no-discriminacion',[164,150,33],'approved'],
  ['congreso-15-20260916-s198-v21','121/000064','igualdad-y-no-discriminacion',[143,157,47],'rejected'],
  ['congreso-15-20260916-s198-v23','121/000064','igualdad-y-no-discriminacion',[138,169,40],'rejected'],
  ['congreso-15-20260916-s198-v24','121/000064','igualdad-y-no-discriminacion',[196,145,6],'approved'],
  ['congreso-15-20260915-s197-v2','122/000251','vivienda',[44,175,127],'rejected'],
  ['congreso-15-20260910-s196-v3','122/000072','inmigracion',[168,31,145],'approved'],
  ['congreso-15-20260910-s196-v16','122/000297','sanitarios',[165,32,148],'approved'],
] as const;

test('diez actos de 2026 con identidad, recuento y explicación documental', () => {
  const rows = parseCongressYear(JSON.parse(readFileSync('public/data/congress/2026.json','utf8')),'2026');
  const selected = rows.filter(row=>receipts.some(([id])=>id===congressSourceKey(row.url)?.id));
  expect(selected).toHaveLength(10);
  const {votes} = publicCongressVotes([],undefined,selected);
  expect(votes).toHaveLength(10);
  for(const [id,dossier,topic,[yes,no,abstentions],outcome] of receipts) {
    const row=selected.find(x=>congressSourceKey(x.url)?.id===id)!;
    expect(registerScope(row).state).toBe('included');
    expect(reviewedCongressFact(row)?.sources.length).toBeGreaterThan(1);
    expect(reviewedCongressFact(row)?.sources.every(url=>Boolean(readableSourceUrl(url)))).toBe(true);
    const vote=votes.find(x=>x.id===id)!;
    expect(vote.dossier).toBe(dossier);
    expect(vote.topics[0]).toBe(topic);
    expect(vote.outcome).toBe(outcome);
    expect(voteLegalStatus(vote)[0]?.status).toBe(outcome==='rejected'?'rejected':'scope-documented');
    if(id.endsWith('-v20')||id.endsWith('-v24')) expect(voteLegalStatus(vote)[0]?.dates).toContainEqual({label:'Entrada en vigor',date:'2026-10-23',verifiedInBoe:true,source:'https://www.boe.es/buscar/doc.php?id=BOE-A-2026-20528'});
    expect(relatedCitizenVotes(vote,votes).every(link=>link.id!==vote.id)).toBe(true);
    expect(vote.tallies).toEqual({for:yes,against:no,abstentions});
    expect(vote.explanation?.fact?.consequence).toBeTruthy();
    for(const key of ['for','against','abstentions'] as const) {
      expect(vote.groups.every(group=>group.tallies[key]!==null)).toBe(true);
      expect(vote.groups.reduce((n,group)=>n+(group.tallies[key]??0),0)).toBe(vote.tallies[key]);
    }
  }
});

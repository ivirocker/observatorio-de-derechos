import { readFileSync } from 'node:fs';
import { expect,test } from 'vitest';
import { parseCongressYear } from '../../shared/data/congress-register.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';
import { voteLegalStatus } from '../../src/data/vote-legal-status';

const read = (year:string) => parseCongressYear(JSON.parse(readFileSync('public/data/congress/'+year+'.json','utf8')),year);

test('cuatro actos históricos elegibles conservan su resultado, grupo, tema y situación jurídica acotada', () => {
  const rows = [...read('2021').filter(x=>/Sesion070\/20210128\/Votacion(?:007|008|009|010)\//.test(x.url)),
    ...read('2023').filter(x=>/Sesion234\/20230214\/Votacion002\//.test(x.url)),
    ...read('2024').filter(x=>/Sesion018\/20240130\/Votacion001\//.test(x.url))];
  const {votes} = publicCongressVotes([],undefined,rows);
  expect(votes).toHaveLength(4);
  const receipts = [
    ['congreso-14-20210128-s70-v7','130/000037','vivienda',[198,146,4],'scope-documented','no determina si se pueden solicitar hoy'],
    ['congreso-14-20210128-s70-v9','130/000039','fiscales-y-economicos',[314,17,16],'scope-documented','no calcula el IRPF aplicable hoy'],
    ['congreso-15-20240130-s18-v1','122/000019','justicia',[7,305,38],'rejected','no aprobó la ley'],
    ['congreso-14-20230214-s234-v2','122/000215','inmigracion',[168,118,53],'lapsed','no concedió la nacionalidad'],
  ] as const;
  for (const [id,dossier,topic,[yes,no,abstentions],status,limit] of receipts) {
    const vote=votes.find(x=>x.id===id)!;
    expect(vote?.dossier).toBe(dossier);
    expect(vote.topics[0]).toBe(topic);
    expect(vote.tallies).toEqual({for:yes,against:no,abstentions});
    for(const key of ['for','against','abstentions'] as const) {
      expect(vote.groups.every(group=>group.tallies[key]!==null)).toBe(true);
      expect(vote.groups.reduce((n,group)=>n+(group.tallies[key]??0),0)).toBe(vote.tallies[key]);
    }
    expect(vote.outcome).toBe(status==='rejected'?'rejected':'approved');
    expect(vote.explanation?.fact?.consequence).toContain(limit);
    expect(voteLegalStatus(vote)[0]?.status).toBe(status);
  }
  expect(votes.some(x=>x.id.endsWith('-s70-v8')||x.id.endsWith('-s70-v10'))).toBe(false);
});

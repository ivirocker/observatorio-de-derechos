import { readFileSync } from 'node:fs';
import { describe,expect,it } from 'vitest';
import { dailyJobReport } from '../../automation/history/parliamentary-schedule.ts';
import { parseParliamentaryCoverage } from '../../shared/data/parliamentary.ts';
import { parseCongressYear } from '../../shared/data/congress-register.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';

const day='2026-12-07';
const fixture={schemaVersion:1,scopeStart:'2020-01-01',lastAttempt:day,status:'partial',congressInitiativesLocated:0,lastSuccess:day,sessionsLocated:4,sessionsProcessed:0,dossiersLocated:0,dossiersProcessed:0,pending:4,breakdown:[]};
describe('cobertura y cola del Congreso',()=>{
  it('separa fallos del día, cola previa y sesiones recientes sin sumar universos',()=>{
    const jobs=[
      {kind:'congress-session',day:'2025-01-01',attempts:3,attemptedOn:'2026-12-01',consecutiveFailures:3,error:'http-403'},
      {kind:'congress-session',day:'2025-01-04',attempts:1,attemptedOn:'2026-11-29',error:'http-503'},
      {kind:'congress-session',day:'2026-12-02',attempts:1,attemptedOn:'2026-12-06',error:'http-503'},
      {kind:'congress-session',day:'2026-12-03',attempts:0},
      {kind:'congress-session',day:'2026-01-05',attempts:1,attemptedOn:day,hash:'saved'},
    ];
    const dailySearch=dailyJobReport(jobs,day,job=>job.day>='2026-12-02');
    const report=parseParliamentaryCoverage({...fixture,dailySearch}).dailySearch;
    expect(report?.lanes[0]).toMatchObject({lane:'current',errors:0,pending:2,queue:{withError:1,deferred:0,notAttempted:1}});
    expect(report?.lanes[1]).toMatchObject({lane:'historical',errors:0,pending:2,queue:{withError:2,deferred:1,notAttempted:0}});
    expect(report?.recent).toMatchObject({attempted:0,pending:2});
    expect(() => parseParliamentaryCoverage({...fixture,dailySearch:{...dailySearch,lanes:dailySearch.lanes.map(row=>({...row,queue:{withError:0,deferred:1,notAttempted:0}}))}})).toThrow('incoherente');
    expect(parseParliamentaryCoverage({...fixture,dailySearch:dailyJobReport(jobs,day)}).dailySearch?.recent).toBeUndefined();
  });

  it('incorpora la convalidación de vivienda sin su trámite posterior ni cambiar recuentos',()=>{
    const rows=parseCongressYear(JSON.parse(readFileSync('public/data/congress/2021.json','utf8')),'2021');
    const pair=rows.filter(row=>/Sesion070\/20210128\/Votacion00[78]\//.test(row.url));
    const {votes}=publicCongressVotes([],undefined,pair);
    expect(votes.map(vote=>vote.id)).toEqual(['congreso-14-20210128-s70-v7']);
    expect(votes[0]?.tallies).toEqual({for:198,against:146,abstentions:4});
    expect(votes[0]?.topics[0]).toBe("vivienda");
    expect(votes[0]?.explanation?.fact?.consequence).toContain('no determina si se pueden solicitar hoy');
  });
});

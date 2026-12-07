import { describe,expect,it } from 'vitest';
import { dailyJobReport } from '../../automation/history/parliamentary-schedule.ts';
import { parseParliamentaryCoverage } from '../../shared/data/parliamentary.ts';

const day='2026-12-07';
const fixture={schemaVersion:1,scopeStart:'2020-01-01',lastAttempt:day,status:'partial',congressInitiativesLocated:0,lastSuccess:day,sessionsLocated:4,sessionsProcessed:0,dossiersLocated:0,dossiersProcessed:0,pending:4,breakdown:[]};
describe('cola del Congreso',()=>{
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
});

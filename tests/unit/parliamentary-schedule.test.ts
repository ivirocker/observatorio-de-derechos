import { describe,it,expect } from 'vitest';
import { dailyLane,dailySlot,dailyJobReport } from '../../automation/history/parliamentary-schedule.ts';
import { parseParliamentaryCoverage } from '../../shared/data/parliamentary.ts';
describe('reparto diario del Congreso',()=>{
  it('reserva los catálogos y equilibra actualidad e histórico sin superar 40 trabajos',()=>{
    const slots=Array.from({length:40},(_,i)=>dailySlot(i,'2026-12-05'));
    expect(slots.filter(s=>s.lane==='current')).toHaveLength(16);
    expect(slots.filter(s=>s.lane==='historical')).toHaveLength(15);
    expect(slots.filter(s=>s.lane==='shared')).toHaveLength(9);
    expect(slots.slice(0,2).every(s=>s.kind==='congress-catalog')).toBe(true);
    const years=['2025','2024','2023','2022','2021','2020'];
    expect(new Set(slots.filter(s=>s.lane==='historical').map(s=>years.find(y=>s.yearRank(y+'-01-01')===0)))).toEqual(new Set(years));
  });
  it('actualiza los bloques al cambiar de año y separa documentos sin fecha',()=>{
    const job={kind:'congress-session',day:'2026-12-05',attempts:0};
    expect(dailyLane(job,'2026-12-05')).toBe('current');
    expect(dailyLane(job,'2027-01-01')).toBe('historical');
    expect(dailyLane({kind:'congress-initiative-detail',attempts:0},'2027-01-01')).toBe('shared');
  });
  it('distingue trabajos, éxitos, fallos y pendientes y valida el informe',()=>{
    const day='2026-12-05';
    const dailySearch=dailyJobReport([{kind:'congress-vote',day,attemptedOn:day,attempts:1,hash:'x',vote:{}},{kind:'congress-session',day:'2025-01-01',attemptedOn:day,attempts:1,error:'http-503'},{kind:'congress-catalog',attempts:0}],day);
    expect(dailySearch.lanes).toEqual([{lane:'current',attempted:1,success:1,errors:0,pending:0},{lane:'historical',attempted:1,success:0,errors:1,pending:1},{lane:'shared',attempted:0,success:0,errors:0,pending:1}]);
    expect(parseParliamentaryCoverage({schemaVersion:1,scopeStart:'2020-01-01',lastAttempt:day,status:'partial',congressInitiativesLocated:0,lastSuccess:day,sessionsLocated:1,sessionsProcessed:0,dossiersLocated:0,dossiersProcessed:0,pending:2,breakdown:[],dailySearch}).dailySearch).toEqual(dailySearch);
  });
});

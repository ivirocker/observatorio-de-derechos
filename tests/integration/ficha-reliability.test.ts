import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import { readCatalog } from '../../shared/data/read-catalog.ts';
import { congressSourceKey, readCongressRegister } from '../../shared/data/congress-register.ts';
import { readParliamentaryCut } from '../../shared/data/parliamentary.ts';
import { reviewedCongressFact } from '../../shared/data/reviewed-congress-facts.ts';
import { publicCongressVotes } from '../../src/data/congress-votes';
import { isProjectReturn, voteDecision } from '../../src/data/vote-decision';
import { voteLegalStatus } from '../../src/data/vote-legal-status';
import { voteEffectPreview } from '../../src/data/vote-effect-preview';
import { readableSourceUrl } from '../../src/data/readable-sources';

const read = (path: string) => readFile(new URL('../../public/data/'+path,import.meta.url), 'utf8');
const directions = ['for','against','abstentions'] as const;
type Tallies = Record<typeof directions[number], number | null>;
type Audit = {state:'not-applicable'|'pending'|'matched'|'mismatch'; diffs: {direction:typeof directions[number];total:number|null;subtotal:number|null}[]};

// Exhaustiveness comes from independent evidence, not from an accidental sum.
function groupAudit(total: Tallies, rows: readonly {tallies:Tallies}[], evidence: 'assent' | 'complete' | 'unknown'): Audit {
  if (evidence === 'assent') return {state:'not-applicable', diffs:[]};
  if (evidence !== 'complete') return {state:'pending', diffs:[]};
  const diffs = directions.flatMap(key => {
    const values = rows.map(row=>row.tallies[key]);
    const subtotal = values.length && values.every(value=>value!==null) ? values.reduce<number>((sum,value)=>sum+(value??0),0) : null;
    return total[key]!==null && subtotal===total[key] ? [] : [{direction:key, total:total[key], subtotal}];
  });
  return {state:diffs.length ? 'mismatch' : 'matched', diffs};
}

it('separa ceros, faltantes, asentimiento y descuadres por sentido', () => {
  const total={for:5,against:3,abstentions:0};
  const split=[{tallies:{for:2,against:3,abstentions:0}},{tallies:{for:3,against:0,abstentions:0}}];
  expect(groupAudit(total,split,'complete')).toEqual({state:'matched',diffs:[]});
  expect(groupAudit(total,[{tallies:{for:4,against:4,abstentions:0}}],'complete').diffs.map(row=>row.direction)).toEqual(['for','against']);
  expect(groupAudit(total,split.slice(0,1),'unknown').state).toBe('pending');
  expect(groupAudit(total,[],'assent').state).toBe('not-applicable');
  expect(groupAudit(total,[{tallies:{...total,abstentions:null}}],'complete').diffs).toEqual([{direction:'abstentions',total:0,subtotal:null}]);
});

it('coteja recuentos completos, efectos de devolución y fechas con acreditación BOE', async () => {
  const [catalog, register, inventory] = await Promise.all([readCatalog(async path=>JSON.parse(await read(path))), readCongressRegister(read), readParliamentaryCut(read)]);
  const {votes} = publicCongressVotes(catalog.release.changes,inventory,register.votes,catalog.release.evidence);
  const known = {matched:0,pending:0,'not-applicable':0,mismatch:0};
  const byIdentity = new Map(register.votes.flatMap(row=>{ const key=congressSourceKey(row.url);return key ? [[key.id,row] as const] : []; }));
  const documented = new Set<string>();
  let returns=0, linkedDates=0, datesWithoutIndividualSource=0;
  for(const vote of votes) {
    const context=vote.identity??vote.id;
    const official=byIdentity.get(context);
    const evidence = official?.byAssent==='yes' && !official.groups.length ? 'assent' : official?.groups.length ? 'complete' : 'unknown';
    const sum = groupAudit(official?.tallies??vote.tallies,vote.groups,evidence);
    if(official && evidence==='complete') expect(directions.map(key=>vote.tallies[key]),context).toEqual(directions.map(key=>official.tallies[key]));
    expect(sum.diffs, context).toEqual([]);
    known[sum.state]++;
    const fact = official ? reviewedCongressFact(official) : undefined;
    if(fact) { expect(vote.outcome,context).toBe(fact.outcome); documented.add(context); }
    if('inventory' in vote.record && vote.record.inventory.verification.status==='verified' && vote.record.inventory.outcome!=='unknown') {
      expect(vote.outcome,context).toBe(vote.record.inventory.outcome); documented.add(context);
    }
    const statuses=voteLegalStatus(vote,inventory,catalog);
    for(const entry of statuses) {
      if(entry.effectSource) expect(entry.effectSource,context).toBe(readableSourceUrl(entry.effectSource));
      for(const date of entry.dates) {
        const description=context+': '+date.label+' '+date.date;
        const proof=readableSourceUrl(date.source);
        if(date.verifiedInBoe) expect(proof,description).toMatch(/^https:\/\/(?:www\.)?boe\.es\//);
        if(date.source) {
          expect(proof,description).toBe(date.source);
          linkedDates++;
        } else { datesWithoutIndividualSource++; console.info("Cita pendiente:", description); }
      }
    }
    if(isProjectReturn(vote) && (vote.outcome==='approved' || vote.outcome==='rejected')) {
      returns++;
      expect(voteDecision(vote).outcome,context).toBe(vote.outcome==='approved' ? 'rejected' : 'continues');
      expect(voteEffectPreview(vote,statuses),context).toMatch(vote.outcome==='approved' ? /^El proyecto quedó rechazado[;.]/ : /^El proyecto pudo seguir su tramitación, pero este voto no lo convirtió en ley\./);
    }
  }
  expect(known.matched).toBeGreaterThan(0);
  expect(documented.size).toBeGreaterThan(0);
  expect(returns).toBeGreaterThan(0);
  expect(linkedDates).toBeGreaterThan(0);
  expect(datesWithoutIndividualSource).toBe(0);
  console.log('Control de fiabilidad:', { fichas:votes.length, desgloses:known, resultados:documented.size, devoluciones:returns, fechasConFuente:linkedDates, fechasSinCitaIndividual:datesWithoutIndividualSource });
});

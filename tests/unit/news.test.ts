import { describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { congressVotes } from '../../src/data/congress-votes';
import { buildNews, newsStart, weeklyNewsSummary, type NewsItem } from '../../src/data/news';
import { publishCongressRegister } from '../../automation/history/congress-register.ts';

const row: CongressRegisterVote = { url:'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion089/20250122/Votacion001/VOT_20250122154424.json',sha256:'a'.repeat(64),date:'2025-01-22',title:'Votación histórica',subject:null,heading:null,subsection:[],dossier:null,byAssent:'no',retrievedOn:'2026-12-04',tallies:{for:171,against:177,abstentions:1},groups:[] };
describe('novedades documentales',()=>{
  it('no usa la fecha de consulta como primera incorporación',()=>{
    const votes=congressVotes([],undefined,[row]);
    expect(buildNews({votes,register:[row],today:'2026-12-05',days:7})).toEqual([]);
    const recorded={...row,firstRecordedOn:'2026-12-04'};
    const items=buildNews({votes,register:[recorded],today:'2026-12-05',days:7});
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({kind:'historical',date:'2026-12-04'});
    expect(items[0]?.description).toContain('22/01/2025');
    expect(buildNews({votes,register:[recorded],today:'2026-12-03',days:7})).toHaveLength(0);
    expect(newsStart('2026-12-05',7)).toBe('2026-11-29');
  });
  it('no duplica un acto reciente por su inclusión en el registro',()=>{
    const recent={...row,date:'2026-12-04',url:row.url.replace('20250122','20261204'),firstRecordedOn:'2026-12-05',retrievedOn:'2026-12-05'};
    const items=buildNews({votes:congressVotes([],undefined,[recent]),register:[recent],today:'2026-12-05',days:7});
    expect(items.map(item=>item.kind)).toEqual(['vote']);
  });
  it('marca como relevantes solo las correcciones estructuradas del asunto, enmienda o recuento',()=>{
    const register: CongressRegisterVote[]=[{...row,detailUrl:row.url.replace('.json','.pdf'),documentaryUpdates:[
      {on:'2026-12-01',kinds:['links']},{on:'2026-12-02',kinds:['amendment']},{on:'2026-12-03',kinds:['tallies']},
      {on:'2026-12-04',kinds:['object']},
    ]}];
    const votes=congressVotes([],undefined,register);
    const corrections=buildNews({votes,register,today:'2026-12-05',days:7}).filter(item=>item.kind==='correction');
    expect(corrections.map(item=>[item.date,item.substantiveCorrection]))
      .toEqual([['2026-12-04',true],['2026-12-03',true],['2026-12-02',true],['2026-12-01',false]]);
  });
  it('preserva fecha real de incorporación entre publicaciones y deja desconocidos los registros previos',async()=>{
    const dir=await mkdtemp(join(tmpdir(),'observatorio-news-'));
    try {
      await publishCongressRegister([row],'2026-12-04',dir);
      const other={...row,url:row.url.replace('Votacion001','Votacion002')};
      await publishCongressRegister([row,other],'2026-12-05',dir);
      await publishCongressRegister([row,other],'2026-12-06',dir);
      const saved=JSON.parse(await readFile(join(dir,'2025.json'),'utf8')) as CongressRegisterVote[];
      expect(saved.find(v=>v.url===row.url)?.firstRecordedOn).toBeUndefined();
      expect(saved.find(v=>v.url===other.url)?.firstRecordedOn).toBe('2026-12-05');
    } finally { await rm(dir,{recursive:true,force:true}); }
  });
});

it('el resumen cuenta hechos distintos y selecciona el último por tipo sin valoración política',()=>{
  const example = (id:string,kind:NewsItem['kind'],date:string):NewsItem=>({id,kind,date,title:id,description:id,sources:[]});
  const newest=example('v2','vote','2026-12-05');
  const historic=example('h1','historical','2026-12-04');
  const items=[example('v1','vote','2026-12-01'),newest,historic,newest];
  expect(weeklyNewsSummary(items)).toEqual({total:3,counts:{vote:2,historical:1,legal:0,correction:0},latest:[newest,historic]});
  expect(weeklyNewsSummary([])).toEqual({total:0,counts:{vote:0,historical:0,legal:0,correction:0},latest:[]});
});

it('la incorporación histórica mantiene su categoría y fecha al ampliar el intervalo',()=>{
  const delayed={...row,date:'2026-11-15',url:row.url.replace('20250122','20261115'),firstRecordedOn:'2026-12-04'};
  const votes=congressVotes([],undefined,[delayed]);
  const week=buildNews({votes,register:[delayed],today:'2026-12-05',days:7});
  const month=buildNews({votes,register:[delayed],today:'2026-12-05',days:30});
  expect(week).toHaveLength(1);
  expect(week[0]).toMatchObject({kind:'historical',date:'2026-12-04'});
  expect(month).toContainEqual(week[0]);
  expect(month).toHaveLength(2);
  expect(month.find(item=>item.kind==='vote')?.date).toBe('2026-11-15');
});

it('no pierde actos, desgloses ni fuentes previas y acepta una cifra antes desconocida',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'observatorio-preservation-'));
  const detailUrl=row.url.replace('.json','.pdf');
  const first={...row,detailUrl,groups:[{label:'Grupo de prueba',tallies:row.tallies}]};
  const partial={...row,url:row.url.replace('Votacion001','Votacion002'),tallies:{...row.tallies,abstentions:null}};
  try {
    await publishCongressRegister([first,partial],'2026-12-04',dir);
    await publishCongressRegister([{...row,retrievedOn:'2026-12-05'},{...partial,retrievedOn:'2026-12-05',tallies:row.tallies}],'2026-12-05',dir);
    await publishCongressRegister([{...row,tallies:{...row.tallies,for:100},retrievedOn:'2026-12-06'}],'2026-12-06',dir);
    const saved=JSON.parse(await readFile(join(dir,'2025.json'),'utf8')) as CongressRegisterVote[];
    expect(saved).toHaveLength(2);
    expect(saved.find(v=>v.url===first.url)).toMatchObject({detailUrl,groups:first.groups,tallies:first.tallies});
    expect(saved.find(v=>v.url===partial.url)?.tallies).toEqual(row.tallies);
  } finally { await rm(dir,{recursive:true,force:true}); }
});

it('registra una mejora una sola vez por día y no confunde una consulta con una corrección',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'observatorio-documentation-'));
  try {
    await publishCongressRegister([row],'2026-12-04',dir);
    const richer={...row,detailUrl:row.url.replace('.json','.pdf'),retrievedOn:'2026-12-05'};
    await publishCongressRegister([richer],'2026-12-05',dir);
    await publishCongressRegister([richer],'2026-12-05',dir);
    await publishCongressRegister([{...richer,retrievedOn:'2026-12-06'}],'2026-12-06',dir);
    const saved=JSON.parse(await readFile(join(dir,'2025.json'),'utf8')) as CongressRegisterVote[];
    expect(saved[0]?.documentaryUpdates).toEqual([{on:'2026-12-05',kinds:['links']}]);
    const items=buildNews({votes:congressVotes([],undefined,saved),register:saved,today:'2026-12-06',days:7});
    expect(items.filter(item=>item.kind==='correction')).toHaveLength(1);
    expect(items[0]?.date).toBe('2026-12-05');
  } finally {await rm(dir,{recursive:true,force:true});}
});

import { describe, expect, it } from 'vitest';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { congressVotes } from '../../src/data/congress-votes';
import { buildNews, newsStart } from '../../src/data/news';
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

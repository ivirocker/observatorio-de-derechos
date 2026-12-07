import { describe,expect,it } from 'vitest';
import { filterNews,groupNews,newsEventDate,newsEventPath,newsPeriod,type NewsSearchRow } from '../../src/data/news-filters';
const rows:NewsSearchRow[]=[
  {item:{id:'vote:one',kind:'vote',title:'Autónomos',date:'2026-12-03',description:'',sources:[]},topics:['autonomos'],text:'autonomos cotizacion'},
  {item:{id:'legal:two',kind:'legal',title:'Vivienda',date:'2026-12-04',description:'',sources:[]},topics:['vivienda'],text:'vivienda alquiler'},
];
describe('filtros y enlaces de novedades',()=>{
  it('combina palabras sin tildes, temas y temas seguidos',()=>{
    expect(filterNews(rows,'AUTÓNOMOS cotización','',[],false,'').map(i=>i.id)).toEqual(['vote:one']);
    expect(filterNews(rows,'','vivienda',['autonomos'],true,'')).toEqual([]);
    expect(filterNews(rows,'','',['autonomos'],true,'')).toHaveLength(1);
    expect(filterNews(rows,'','',[],true,'')).toEqual([]);
  });
  it('agrupa por fecha sin duplicar hechos',()=>expect(groupNews(rows.map(r=>r.item)).map(([date])=>date)).toEqual(['2026-12-04','2026-12-03']));
  it('enlaza el hecho y su fecha sin incluir preferencias',()=>{
    const params=new URLSearchParams(newsEventPath(rows[0]!.item).split('?')[1]);
    expect(params.get('event')).toBe('vote:one');
    expect(newsEventDate(params,'2026-12-05')).toBe('2026-12-03');
    expect(newsEventDate(new URLSearchParams('event=x&on=2026-02-31'),'2026-12-05')).toBeUndefined();
    expect(newsEventDate(new URLSearchParams('event=x&on=2027-01-01'),'2026-12-05')).toBeUndefined();
    expect(newsPeriod(new URLSearchParams())).toBe(30);
    expect(newsPeriod(new URLSearchParams("days=7"))).toBe(7);
    expect(newsPeriod(new URLSearchParams('days=90'))).toBe(90);
    expect(filterNews(rows,'','',[],false,'legal:two')).toHaveLength(1);
  });
});

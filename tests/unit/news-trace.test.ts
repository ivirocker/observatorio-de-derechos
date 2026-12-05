import { describe,expect,it } from 'vitest';
import type { NewsItem } from '../../src/data/news';
import { relatedNews } from '../../src/data/news-trace';
const event=(id:string,kind:NewsItem['kind'],date:string,voteId:string,relatedVoteIds?:string[]):NewsItem=>({id,kind,date,title:'Mismo título',description:'',voteId,relatedVoteIds,sources:[]});
describe('trazabilidad de novedades',()=>{
  it('relaciona por identificador, no por título ni por otra norma del mismo voto',()=>{
    const publication=event('legal:BOE-A-2026-1:Publicación en el BOE:2026-09-10','legal','2026-09-10','v1',['v2']);
    const entry=event('legal:BOE-A-2026-1:Entrada en vigor:2026-09-11','legal','2026-09-11','v2');
    const other=event('legal:BOE-A-2026-2:Publicación en el BOE:2026-09-10','legal','2026-09-10','v1');
    const first=event('vote:v1','vote','2026-09-01','v1');
    const second=event('vote:v2','vote','2026-09-02','v2');
    const unrelated=event('vote:v3','vote','2026-09-03','v3');
    expect(relatedNews(publication,[publication,entry,other,first,second,unrelated,publication]).map(i=>i.id)).toEqual([first.id,second.id,publication.id,entry.id]);
    expect(relatedNews(first,[publication,other,unrelated]).map(i=>i.id)).toEqual([first.id,publication.id,other.id]);
  });
});

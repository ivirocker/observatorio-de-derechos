import { isVoteTopic, voteTopics, type VoteTopic } from '../../shared/model/vote-topics.ts';
import { normalized } from './views';
import { citizenVoteSummary } from './citizen-vote-summary';
import { newsCitizenSummary } from './news-citizen-summary';
import type { NewsItem } from './news';
import type { CongressVote } from './congress-votes';
import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';
import { paths, withParams } from '../navigation/routes';

export function newsPeriod(params:URLSearchParams):7|30|90 {
  return params.get('days')==='90'?90:params.get('days')==='30'?30:7;
}
export function newsEventDate(params:URLSearchParams,today:string) {
  const on=params.get('on')??'';
  if(!params.get('event')||!/^\d{4}-\d{2}-\d{2}$/.test(on)||on<'2020-01-01'||on>today)return undefined;
  const time=Date.parse(on+'T00:00:00Z');
  return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===on?on:undefined;
}
export function newsEventPath(item:NewsItem) {
  return withParams(paths.news,{on:item.date,event:item.id,view:item.kind==='historical'||item.kind==='correction'?'archive':'',type:item.kind});
}
export type NewsSearchRow={item:NewsItem;topics:readonly VoteTopic[];text:string};
export function newsSearchIndex(items:readonly NewsItem[],votes:ReadonlyMap<string,CongressVote>,initiatives:readonly ParliamentaryInitiative[]):NewsSearchRow[] {
  const summaries=new Map<string,ReturnType<typeof citizenVoteSummary>>();
  return items.map(item=>{
    const vote=item.voteId?votes.get(item.voteId):undefined;
    let summary=vote&&summaries.get(vote.id);
    if(vote&&!summary){summary=citizenVoteSummary(vote,initiatives);summaries.set(vote.id,summary);}
    const content=newsCitizenSummary(item,summary);
    const topics=vote?.topics??[];
    return {item,topics,text:normalized([item.title,item.description,item.milestone,item.measure?.title,content.what,content.affected?.text,content.consequence?.text,...topics.map(id=>voteTopics[id])].filter(Boolean).join(' '))};
  });
}
export function filterNews(rows:readonly NewsSearchRow[],query:string,topic:string,followed:readonly VoteTopic[],onlyFollowed:boolean,eventId:string) {
  const terms=normalized(query).split(' ').filter(Boolean);
  return rows.filter(row=>(!eventId||row.item.id===eventId)&&(!isVoteTopic(topic)||row.topics.includes(topic))&&
    (!onlyFollowed||row.topics.some(id=>followed.includes(id)))&&terms.every(term=>row.text.includes(term))).map(row=>row.item);
}
export function groupNews(items:readonly NewsItem[]) {
  const groups=new Map<string,NewsItem[]>();
  for(const item of items){const group=groups.get(item.date);if(group)group.push(item);else groups.set(item.date,[item]);}
  return [...groups.entries()].sort(([a],[b])=>b.localeCompare(a));
}

import { isVoteTopic, voteTopics, type VoteTopic } from '../../shared/model/vote-topics.ts';
import { normalized } from './views';
import { citizenVoteSummary } from './citizen-vote-summary';
import { newsCitizenSummary } from './news-citizen-summary';
import type { NewsItem } from './news';
import type { CongressVote } from './congress-votes';
import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';
export { newsPeriod, newsEventDate, newsEventPath } from './news-links';

export type NewsSearchRow={item:NewsItem;topics:readonly VoteTopic[];text:string};
export function newsSearchIndex(items:readonly NewsItem[],votes:ReadonlyMap<string,CongressVote>,initiatives:readonly ParliamentaryInitiative[]):NewsSearchRow[] {
  const summaries=new Map<string,ReturnType<typeof citizenVoteSummary>>();
  return items.map(item=>{
    const vote=item.voteId?votes.get(item.voteId):undefined;
    let summary=vote&&summaries.get(vote.id);
    if(vote&&!summary){summary=citizenVoteSummary(vote,initiatives);summaries.set(vote.id,summary);}
    const content=newsCitizenSummary(item,summary);
    const topics=[...new Set([...(vote?.topics??[]),...(item.relatedVoteIds??[]).flatMap(id=>votes.get(id)?.topics??[])])];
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

import type { NewsItem } from './news';

const ids=(item:NewsItem)=>new Set([item.voteId,...item.relatedVoteIds??[]].filter((id):id is string=>Boolean(id)));
const instrument=(item:NewsItem)=>item.kind==='legal'&&item.id.startsWith('legal:')?item.id.split(':').slice(1,-2).join(':'):'';
export function relatedNews(item:NewsItem,events:readonly NewsItem[]){
  const key=instrument(item), linked=ids(item);
  if(key)for(const event of events)if(instrument(event)===key)for(const id of ids(event))linked.add(id);
  const selected=new Map<string,NewsItem>();
  for(const event of events){
    const sameVote=[...ids(event)].some(id=>linked.has(id));
    // For a specific law, never include a different law simply because a vote covers both.
    if(event.id===item.id||(key&&instrument(event)===key)||(sameVote&&(!key||event.kind!=='legal')))selected.set(event.id,event);
  }
  selected.set(item.id,item);
  return [...selected.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}

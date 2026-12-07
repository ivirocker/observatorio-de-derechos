import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from './congress-votes';
import { followKey, followedVoteIds, type FollowedInitiative } from './followed-initiative-model';
import { followTarget } from './initiative-following';
import { buildNews } from './news';
import { readableSourceUrls } from './readable-sources';

export function followedActivity(follow: FollowedInitiative, votes: readonly CongressVote[], today: string, catalog?: Catalog, inventory?: ParliamentaryInventory) {
  const anchor = votes.find(vote=>followedVoteIds(vote).includes(follow.voteId));
  const matching = votes.filter(vote=> {
    if (vote === anchor) return true;
    if (follow.kind !== 'dossier') return false;
    const target = followTarget(vote,inventory?.initiatives);
    return target.kind==='dossier' && followKey(target)===followKey(follow);
  });
  const start = anchor?.date ?? follow.date;
  const days = Math.max(1,1+Math.round((Date.parse(today)-Date.parse(start))/86_400_000));
  const events = buildNews({votes:matching,catalog,inventory,today,days}).flatMap(item=>{
    // A date alone cannot establish the order of two acts on the same day.
    if(item.date<=start)return [];
    if(item.kind==='vote')return [item];
    if(item.kind!=='legal'||item.milestone!=='Publicación en el BOE')return [];
    const sources=readableSourceUrls(item.sources).filter(url=>/^(?:www\.)?boe\.es$/.test(new URL(url).hostname));
    return sources.length ? [{...item,sources}] : [];
  });
  return {anchor,events};
}

/** A newer documented event changes display order, never stored preferences. */
export function rankedFollowedActivities(follows: readonly FollowedInitiative[], votes: readonly CongressVote[], today: string, catalog?: Catalog, inventory?: ParliamentaryInventory) {
  return follows.map(item=>({item,...followedActivity(item,votes,today,catalog,inventory)}))
    .sort((a,b)=>(b.events[0]?.date??'').localeCompare(a.events[0]?.date??''));
}

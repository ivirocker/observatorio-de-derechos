import type { CongressVote } from './congress-votes';

export const followLimit = 100;
type FollowAnchor = { voteId: string; title: string; date: string };
export type FollowedInitiative = FollowAnchor & ({ kind: 'dossier'; legislature: string; dossier: string } | { kind: 'vote' });

export const legislaturePattern = /^(?:[IVXLCDM]{1,10}|\d{1,2})$/;
export const dossierPattern = /^\d{3}\/\d{6}$/;
export const followedVoteIds = (vote: CongressVote) => [vote.identity ?? vote.id,vote.id,...vote.aliases];

export function followKey(follow: FollowedInitiative) {
  return follow.kind === 'dossier' ? 'dossier:'+follow.legislature+':'+follow.dossier : 'vote:'+follow.voteId;
}

export function matchingFollow(follows: readonly FollowedInitiative[], target: FollowedInitiative, vote?: CongressVote) {
  return follows.find(item=>followKey(item)===followKey(target) || (item.kind==='vote' && Boolean(vote && followedVoteIds(vote).includes(item.voteId))));
}

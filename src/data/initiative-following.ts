import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';
import { citizenVoteTitle } from './citizen-vote-title';
import type { CongressVote } from './congress-votes';
import { documentedInitiative } from './documented-initiative';
import { readableSourceUrls } from './readable-sources';
import { dossierPattern, legislaturePattern, type FollowedInitiative } from './followed-initiative-model';

export function followTarget(vote: CongressVote, initiatives: readonly ParliamentaryInitiative[] = []): FollowedInitiative {
  const anchor = { voteId:vote.identity??vote.id, date:vote.date, title:citizenVoteTitle(vote).slice(0,240) };
  const reviewed = documentedInitiative(vote,initiatives);
  // Do not fall back to a decree dossier when the vote opened a distinct bill procedure.
  const proceduralBill = ('inventory' in vote.record && vote.record.inventory.stage === 'procedural' && /tramitaci[oó]n como proyecto de ley/i.test(vote.record.inventory.subject)) ||
    vote.explanation?.scope.startsWith('Tramitación urgente como ley');
  const legislature = (reviewed?.legislature ?? vote.legislature).toUpperCase();
  const registered = 'register' in vote.record ? vote.record.register : undefined;
  const official = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const originalDossier = vote.dossier;
  const explicitLink = readableSourceUrls(vote.sourceUrls).some(value=>{
    const url=new URL(value);
    return /^(?:www\.)?congreso\.es$/.test(url.hostname) &&
      url.searchParams.get('_iniciativas_id')===originalDossier &&
      url.searchParams.get('_iniciativas_legislatura')?.toUpperCase()===legislature;
  });
  const dossier = reviewed?.dossier ?? (registered?.dossier===originalDossier ||
    official?.verification.status==='verified' && official.dossier===originalDossier && official.initiativeIds.length<=1 ||
    explicitLink ? originalDossier : undefined);
  if (dossier && dossierPattern.test(dossier) && legislaturePattern.test(legislature) && (!proceduralBill || dossier.startsWith('121/'))) {
    return {...anchor,title:reviewed?.title.slice(0,240)??anchor.title,kind:'dossier',legislature,dossier};
  }
  return {...anchor,kind:'vote'};
}

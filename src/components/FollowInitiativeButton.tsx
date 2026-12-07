import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from '../data/congress-votes';
import { followTarget } from '../data/initiative-following';
import { followLimit, matchingFollow } from '../data/followed-initiative-model';
import type { PersonalLibrary } from '../data/personal-library';

export function FollowInitiativeButton({vote,initiatives,personal}: {
  vote: CongressVote; initiatives: readonly ParliamentaryInitiative[]; personal: PersonalLibrary;
}) {
  const target = followTarget(vote,initiatives);
  const existing = matchingFollow(personal.library.following,target,vote);
  const label = (existing??target).kind==='dossier' ? 'esta iniciativa' : 'esta votación';
  const unavailable = !existing && personal.library.following.length>=followLimit;
  return <div className="vote-follow">
    <button className="button" type="button" aria-pressed={Boolean(existing)} disabled={unavailable}
      onClick={()=>personal.toggleFollow(target,vote)}>
      {existing?'Dejar de seguir ':'Seguir '}{label}
    </button>
    {unavailable ? <p className="vote-source-note">Límite de {followLimit} seguimientos. Quita uno en Mi espacio.</p> :
      (existing??target).kind==='vote' && <p className="vote-source-note">Sin expediente vinculado con certeza. Puedes seguir esta votación en Mi espacio.</p>}
  </div>;
}

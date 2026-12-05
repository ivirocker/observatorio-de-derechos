import { nonMaterialAct,registerScope,type ScopeDecision,type ScopeCounts } from '../../shared/data/congress-scope.ts';
import { congressSourceKey,type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import type { CongressVote } from './congress-votes';
import { documentedInitiative } from './documented-initiative';

export type PublicVoteSelection={votes:CongressVote[];excluded:Map<string,ScopeDecision>;counts:ScopeCounts};
const decisive=new Set(['final','ratification','return-amendment','veto','veto-override','repeal']);
const pending=(reason:string):ScopeDecision=>({state:'pending',reason});
const excluded=(reason:string):ScopeDecision=>({state:'excluded',reason});

/** Evaluate after reconciliation so no alias or legacy route can bypass the same public selection. */
export function selectPublicVotes(votes:readonly CongressVote[],register:readonly CongressRegisterVote[]=[],inventory?:ParliamentaryInventory):PublicVoteSelection {
  const registered=new Map(register.flatMap(row=>{const key=congressSourceKey(row.url)?.id;return key?[[key,row] as const]:[];}));
  const result:PublicVoteSelection={votes:[],excluded:new Map(),counts:{included:0,excluded:0,pending:0}};
  for(const vote of votes) {
    const row='register' in vote.record?vote.record.register:[vote.identity??'',vote.id,...vote.aliases].map(id=>registered.get(id)).find(Boolean);
    const record='inventory' in vote.record?vote.record.inventory:undefined;
    const legacy='legacy' in vote.record?vote.record.legacy:undefined;
    const initiative=documentedInitiative(vote,inventory?.initiatives??[]);
    const hard=nonMaterialAct(row?.heading??'',row?.subject??vote.subject,row?.subsection.join(' ')??'');
    const registeredDecision=row?registerScope(row):undefined;
    let decision:ScopeDecision;
    if(hard)decision=hard;
    else if(initiative?.binding==='non-binding')decision=excluded('Iniciativa no vinculante, sin decisión legislativa material.');
    else if(record?.stage==='procedural'||legacy?.stage==='procedural')decision=excluded('Trámite parlamentario auxiliar; no decide el contenido normativo.');
    else if(registeredDecision&&registeredDecision.state!=='pending')decision=registeredDecision;
    else if(record&&initiative&&initiative.binding==='binding'&&decisive.has(record.stage)&&initiative.collectiveIds.length&&initiative.proposed&&
      (initiative.effects.some(effect=>effect.evidenceIds.length&&['expansion','restriction','mixed'].includes(effect.proposedDirection))||record.id==='congreso-xiv-196-2'))
      decision={state:'included',reason:'Acto legislativo vinculado a una propuesta material y colectivos verificados documentalmente.'};
    else if(legacy&&(!legacy.stage||decisive.has(legacy.stage))&&vote.changes.some(change=>change.verification==='verificado-documentalmente'&&change.affectedArticles.length&&change.collectives.length))
      decision={state:'included',reason:'Votación legislativa vinculada a un cambio normativo documentado.'};
    else decision=registeredDecision??pending('Falta confirmar el alcance material de esta votación.');
    result.counts[decision.state]++;
    if(decision.state==='included')result.votes.push(vote);
    else for(const id of new Set([vote.id,vote.identity??vote.id,...vote.aliases]))result.excluded.set(id,decision);
  }
  return result;
}

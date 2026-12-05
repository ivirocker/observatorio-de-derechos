import type { CongressVote } from './congress-votes';
import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';

export function documentedInitiative(vote: CongressVote, initiatives: readonly ParliamentaryInitiative[]) {
  const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
  if (!record || record.verification.status !== 'verified') return undefined;
  const verified = initiatives.filter(row => row.verification.status === 'verified' && row.chamber === 'congress' &&
    record.initiativeIds.includes(row.id) && row.voteIds.includes(record.id));
  // A vote to open a bill's procedure is not a vote on the underlying decree's substance.
  if (record.stage === 'procedural' && /tramitaci[oó]n como proyecto de ley/i.test(record.subject)) {
    const bills = verified.filter(row => row.type === 'bill' && row.dossier.startsWith('121/'));
    return bills.length === 1 ? bills[0] : undefined;
  }
  if (verified.length === 1) return verified[0];
  const exact = verified.filter(row => row.dossier === record.dossier);
  return exact.length === 1 && record.stage !== 'procedural' && record.stage !== 'partial' ? exact[0] : undefined;
}


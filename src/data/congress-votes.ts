import type { Change, Vote } from '../../shared/model/catalog.ts';
import type { IndependentVote, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { groupLabel, voteStageLabel } from './parliamentary';
import { uniqueVotes, voteKey, voteStages } from './views';

type Direction = 'for' | 'against' | 'abstentions';
type Group = { id: string; label: string; tallies: Record<Direction, number | null> };

export type CongressVote = {
  id: string;
  title: string;
  subject: string;
  date: string;
  stage: string;
  legislature: string;
  groups: Group[];
  tallies: Record<Direction, number | null>;
  outcome: NonNullable<Vote['outcome']>;
  changes: readonly Change[];
  initiativeIds: readonly string[];
  record: { legacy: Vote } | { inventory: IndependentVote };
};

const congress = 'Congreso de los Diputados';

export function congressVotes(changes: readonly Change[], data?: ParliamentaryInventory): CongressVote[] {
  const rows = new Map<string, CongressVote>();
  const initiatives = new Map(data?.initiatives.map((row) => [row.id, row]));
  for (const { vote, changes: records } of uniqueVotes(changes)) {
    if (vote.chamber !== congress && vote.chamber !== 'Congreso') continue;
    const id = voteKey(vote);
    const stage = vote.stage ? voteStages[vote.stage] : 'Votación parlamentaria';
    rows.set(id, {
      id, title: records[0]?.title ?? vote.subject ?? stage, subject: vote.subject ?? '',
      date: vote.date, stage, legislature: vote.legislature?.toUpperCase() ?? '', outcome: vote.outcome ?? 'unknown',
      tallies: vote, groups: (vote.groups ?? []).map((group) => ({ id: group.name, label: group.name, tallies: group })),
      changes: records, initiativeIds: [], record: { legacy: vote },
    });
  }
  for (const vote of data?.votes ?? []) {
    if (vote.chamber !== 'congress') continue;
    rows.set(vote.id, {
      id: vote.id, title: initiatives.get(vote.initiativeIds[0] ?? '')?.title ?? vote.subject,
      subject: vote.subject, date: vote.heldOn, stage: voteStageLabel[vote.stage], legislature: vote.legislature.toUpperCase(),
      outcome: vote.outcome, tallies: vote.tallies,
      groups: vote.groups.map(({ id, tallies }) => ({ id, label: groupLabel(id), tallies })),
      changes: rows.get(vote.id)?.changes ?? [], initiativeIds: vote.initiativeIds, record: { inventory: vote },
    });
  }
  return [...rows.values()].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'es'));
}

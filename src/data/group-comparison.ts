import type { CongressVote } from './congress-votes';
import { congressGroupDisplayLabel, congressGroupFilterKey } from './congress-groups';
import { voteDirections, type VoteTallies } from './vote-distribution';

// The official tally keeps these votes, but they cannot be attributed to a political group.
export const unattributedGroupKey = congressGroupFilterKey('Grupo sin identificar');

export const comparisonKinds = ['for', 'against', 'abstentions', 'split', 'zero'] as const;
export type ComparisonKind = typeof comparisonKinds[number];
export type GroupPosition = { kind: ComparisonKind | 'missing'; tallies?: VoteTallies };
export type ComparisonGroup = { key: string; label: string };
export const comparisonLabels = {
  for: 'Solo a favor', against: 'Solo en contra', abstentions: 'Solo abstenciones',
  split: 'Voto dividido', zero: 'Sin votos en estos sentidos', missing: 'Sin recuento completo',
} as const;

export function comparisonGroups(votes: readonly CongressVote[]): ComparisonGroup[] {
  const groups = new Map<string, string>();
  for (const vote of votes) for (const group of vote.groups) {
    const key = congressGroupFilterKey(group.label);
    if (key !== unattributedGroupKey && !groups.has(key)) groups.set(key, congressGroupDisplayLabel(group.label));
  }
  return [...groups].map(([key, label]) => ({ key, label })).sort((a,b) => a.label.localeCompare(b.label, 'es'));
}

export function groupPosition(vote: CongressVote, key: string): GroupPosition {
  if (key === unattributedGroupKey) return { kind: 'missing' };
  const matches = vote.groups.filter(group => congressGroupFilterKey(group.label) === key);
  // Ambiguous or absent group data do not establish non-participation or abstention.
  if (matches.length !== 1) return { kind: 'missing' };
  const tallies = matches[0]!.tallies;
  if (voteDirections.some(([direction]) => {
    const value = tallies[direction];
    return value === null || !Number.isSafeInteger(value) || value < 0;
  })) return { kind: 'missing', tallies };
  const positive = voteDirections.filter(([direction]) => (tallies[direction] ?? 0) > 0);
  return { kind: positive.length === 0 ? 'zero' : positive.length > 1 ? 'split' : positive[0]![0], tallies };
}

// Compare documented sets of voting directions, not group size or number of deputies.
export function groupsDisagree(positions: readonly GroupPosition[]): boolean {
  if (positions.length < 2 || positions.some(position => position.kind === 'missing' || !position.tallies)) return false;
  const signatures = positions.filter(position => position.kind !== 'zero').map(position =>
    voteDirections.filter(([direction]) => (position.tallies![direction] ?? 0) > 0).map(([direction]) => direction).join(','));
  return new Set(signatures).size > 1;
}

export function compareCongressGroups(votes: readonly CongressVote[], requestedGroups: readonly ComparisonGroup[], onlyDisagreements = false) {
  const groups = requestedGroups.filter(group => group.key !== unattributedGroupKey);
  const allRows = votes.map(vote => ({ vote, positions: groups.map(group => groupPosition(vote, group.key)) }));
  const hasCompleteCounts = (row: typeof allRows[number]) => groups.length >= 2 && row.positions.every(position => position.kind !== 'missing');
  const eligible = allRows.filter(hasCompleteCounts);
  const yearCounts = new Map<string, { year: string; total: number; comparable: number }>();
  for (const row of allRows) {
    const year = row.vote.date.slice(0, 4);
    const count = yearCounts.get(year) ?? { year, total: 0, comparable: 0 };
    count.total++;
    if (hasCompleteCounts(row)) count.comparable++;
    yearCounts.set(year, count);
  }
  const coverageByYear = [...yearCounts.values()].sort((a, b) => b.year.localeCompare(a.year));
  const disagreements = eligible.filter(row => groupsDisagree(row.positions));
  const rows = onlyDisagreements ? disagreements : allRows;
  const common = onlyDisagreements ? disagreements : eligible;
  const summaries = groups.map((group, index) => {
    const counts: Record<ComparisonKind, number> = { for: 0, against: 0, abstentions: 0, split: 0, zero: 0 };
    for (const row of common) {
      const kind = row.positions[index]!.kind;
      if (kind !== 'missing') counts[kind]++;
    }
    return { ...group, counts, complete: allRows.filter(row => row.positions[index]!.kind !== 'missing').length };
  });
  const groupsWithoutCompleteCounts = groups.filter((_, index) =>
    allRows.length > 0 && allRows.every(row => row.positions[index]!.kind === 'missing'));
  return { rows, coverageByYear, groupsWithoutCompleteCounts, totalCount: allRows.length, eligibleCount: eligible.length, disagreementCount: disagreements.length, commonCount: common.length, summaries };
}

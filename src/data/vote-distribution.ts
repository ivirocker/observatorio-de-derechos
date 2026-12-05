export const voteDirections = [['for', 'A favor'], ['against', 'En contra'], ['abstentions', 'Abstenciones']] as const;
export type VoteDirection = typeof voteDirections[number][0];
export type VoteTallies = Record<VoteDirection, number | null>;

// Only draw proportional charts when all three directions have a valid count.
// Neither non-voters nor other vote types are silently assumed to be zero.
export function voteDistribution(tallies: VoteTallies) {
  const values = voteDirections.map(([key]) => tallies[key]);
  if (values.some(value => value === null || !Number.isSafeInteger(value) || value < 0)) return undefined;
  const total = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  if (!total || !Number.isSafeInteger(total)) return undefined;
  let offset = 0;
  const segments = voteDirections.map(([key, label]) => {
    const count = tallies[key]!;
    const start = offset / total * 100;
    offset += count;
    const end = offset / total * 100;
    return { key, label, count, start, width: end - start, percent: count / total * 100 };
  });
  return { total, segments };
}

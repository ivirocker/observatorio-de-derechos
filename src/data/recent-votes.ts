import type { VoteTopic } from '../../shared/model/vote-topics.ts';

type DatedVote = { date: string; topics: readonly VoteTopic[] };
export const recentVoteDays = 7;

export function madridDay(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value ?? '').join('-');
}

// Includes today and the previous six calendar days, never future dates.
export function recentVoteCounts(votes: readonly DatedVote[], today: string): Map<VoteTopic, number> {
  const end = Date.parse(today + 'T00:00:00Z');
  const counts = new Map<VoteTopic, number>();
  if (!Number.isFinite(end)) return counts;
  const start = new Date(end - (recentVoteDays - 1) * 86_400_000).toISOString().slice(0, 10);
  for (const vote of votes) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(vote.date) || vote.date < start || vote.date > today) continue;
    for (const topic of new Set(vote.topics)) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  }
  return counts;
}

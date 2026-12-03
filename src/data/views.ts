import type { Change, Vote } from '../../shared/model/catalog.ts';
import { impactLabel } from '../design-system/impact-label';

export const byPublication = (first: Change, second: Change) =>
  second.publishedOn.localeCompare(first.publishedOn) || first.title.localeCompare(second.title, 'es');

export const voteStages = {
  final: 'Votación final', partial: 'Votación parcial o de dictamen', procedural: 'Votación de trámite',
  ratification: 'Convalidación del real decreto-ley',
};
export const voteOutcomes = { approved: 'Aprobada', rejected: 'Rechazada', other: 'Otro resultado', unknown: 'Resultado pendiente de documentar' };

export function options(values: Iterable<string>) {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, 'es'));
}

export function frequencies<T>(values: readonly T[], key: (value: T) => string) {
  const totals = new Map<string, number>();
  for (const value of values) {
    const label = key(value);
    totals.set(label, (totals.get(label) ?? 0) + 1);
  }
  return totals;
}

export function publicationYears(changes: readonly Change[], from: string, to: string) {
  const totals = frequencies(changes, (entry) => entry.publishedOn.slice(0, 4));
  const first = Number(from.slice(0, 4));
  const last = Number(to.slice(0, 4));
  return Array.from({ length: last - first + 1 }, (_, index) => {
    const label = String(first + index);
    return { label, count: totals.get(label) ?? 0 };
  });
}

function normalized(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es');
}

export const filterKeys = ['q', 'category', 'year', 'collective', 'party', 'impact'] as const;
export type Filters = Record<typeof filterKeys[number], string>;

export function filtersFrom(params: URLSearchParams): Filters {
  const field = (name: keyof Filters) => params.get(name) ?? '';
  return { q: field('q'), category: field('category'), year: field('year'),
    collective: field('collective'), party: field('party'), impact: field('impact') };
}

export function filterChanges(changes: readonly Change[], filters: Filters) {
  const term = normalized(filters.q.trim());
  return changes.filter((change) => {
    if (filters.year && change.publishedOn.slice(0, 4) !== filters.year) return false;
    if (filters.category && change.category !== filters.category) return false;
    if (filters.collective && !change.collectives.includes(filters.collective)) return false;
    if (filters.party && !change.votes.some((vote) => vote.parties?.includes(filters.party))) return false;
    if (filters.impact && impactLabel(change) !== filters.impact) return false;
    return !term || normalized([change.title, change.summary, change.category, change.legalReference, ...change.collectives].join(' ')).includes(term);
  }).sort(byPublication);
}

export function voteKey(vote: Vote) {
  return vote.id ?? [vote.reference, vote.date, vote.subject, vote.total].join('/');
}

export function uniqueVotes(changes: readonly Change[]) {
  const rows = new Map<string, { vote: Vote; changes: Change[] }>();
  for (const change of changes) {
    for (const vote of change.votes) {
      const key = voteKey(vote);
      const existing = rows.get(key);
      if (existing) existing.changes.push(change);
      else rows.set(key, { vote, changes: [change] });
    }
  }
  return [...rows.values()].sort((a, b) => b.vote.date.localeCompare(a.vote.date) || a.vote.chamber.localeCompare(b.vote.chamber, 'es'));
}

const milestones = {
  approval: 'Aprobación definitiva', publication: 'Publicación', entryIntoForce: 'Entrada en vigor', repeal: 'Derogación',
};

export function timelineFor(change: Change) {
  const legalDates = change.milestones ?? [
    { kind: 'approval' as const, date: change.approvedOn, references: change.approvalReferences ?? [] },
    { kind: 'publication' as const, date: change.publishedOn, references: [] },
    { kind: 'entryIntoForce' as const, date: change.effectiveOn, references: [] },
    ...(change.repealedOn ? [{ kind: 'repeal' as const, date: change.repealedOn, references: [] }] : []),
  ];
  const events = legalDates.map(({ kind, date, references }) => ({ kind, date, references, label: milestones[kind] }));
  return [
    ...events,
    ...(change.documentedActions ?? []).map((action) => ({
      kind: action.role, date: action.eventOn, references: action.references,
      label: action.role === 'initiative' ? 'Iniciativa legislativa' : 'Ejecución',
    })),
    ...change.votes.map((vote) => ({
      kind: 'vote', date: vote.date, references: [vote.reference], label: vote.stage ? voteStages[vote.stage] : 'Votación parlamentaria',
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

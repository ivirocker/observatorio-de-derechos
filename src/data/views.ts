import type { Change, Evidence, Vote } from '../../shared/model/catalog.ts';
import { date } from '../../shared/validation/fields.ts';
import { impactLabel } from '../design-system/impact-label';

export const byPublication = (first: Change, second: Change) =>
  second.publishedOn.localeCompare(first.publishedOn) || first.title.localeCompare(second.title, 'es');

export const voteStages = {
  final: 'Votación final', partial: 'Votación parcial o de dictamen', procedural: 'Votación de trámite',
  ratification: 'Convalidación del real decreto-ley', 'veto-override': 'Votación sobre el veto del Senado',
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

export function normalized(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es')
    .replace(/\barts?\.?\s+(?=\d)/g, 'articulo ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

export const filterKeys = ['q', 'category', 'year', 'from', 'to', 'collective', 'party', 'impact'] as const;
export type Filters = Record<typeof filterKeys[number], string>;

export function filtersFrom(params: URLSearchParams): Filters {
  const field = (name: keyof Filters) => (params.get(name) ?? '').slice(0, 180);
  return { q: field('q'), category: field('category'), year: field('year'), from: field('from'), to: field('to'),
    collective: field('collective'), party: field('party'), impact: field('impact') };
}

export function dateFilterError(filters: Pick<Filters, 'from' | 'to'>) {
  try {
    if (filters.from) date(filters.from, 'fecha inicial');
    if (filters.to) date(filters.to, 'fecha final');
  } catch {
    return 'Usa fechas válidas para el intervalo de publicación.';
  }
  return filters.from && filters.to && filters.from > filters.to ? 'La fecha inicial debe ser anterior o igual a la fecha final.' : '';
}

export function searchIndex(changes: readonly Change[], evidence: readonly Evidence[]) {
  const sources = new Map(evidence.map(({ id, title, locator }) => [id, title + ' ' + locator]));
  return new Map(changes.map((change) => [change.id, {
    heading: normalized([change.title, change.lawTitle, change.legalReference, ...change.affectedArticles].join(' ')),
    text: normalized([change.summary, change.before.text, change.after.text, change.category, change.jurisdiction,
      ...change.collectives, ...change.references.map((id) => sources.get(id))].join(' ')),
  }]));
}

export function filterChanges(changes: readonly Change[], filters: Filters, index = searchIndex(changes, [])) {
  if (dateFilterError(filters)) return [];
  const terms = [...new Set([...filters.q.matchAll(/"([^"]+)"|([^\s"]+)/g)].map((match) => normalized(match[1] ?? match[2] ?? '')).filter(Boolean))];
  const rank = new Map<string, number>();
  return changes.filter((change) => {
    if (filters.year && change.publishedOn.slice(0, 4) !== filters.year) return false;
    if (filters.from && change.publishedOn < filters.from) return false;
    if (filters.to && change.publishedOn > filters.to) return false;
    if (filters.category && change.category !== filters.category) return false;
    if (filters.collective && !change.collectives.includes(filters.collective)) return false;
    if (filters.party && !change.votes.some((vote) => vote.parties?.includes(filters.party))) return false;
    if (filters.impact && impactLabel(change) !== filters.impact) return false;
    if (!terms.length) return true;
    const record = index.get(change.id);
    if (!record) return false;
    let score = 0;
    for (const term of terms) {
      if (record.heading.includes(term)) score += 2;
      else if (record.text.includes(term)) score += 1;
      else return false;
    }
    rank.set(change.id, score);
    return true;
  }).sort((a, b) => (rank.get(b.id) ?? 0) - (rank.get(a.id) ?? 0) || byPublication(a, b));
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
  approval: 'Aprobación de la disposición', publication: 'Publicación', entryIntoForce: 'Entrada en vigor', repeal: 'Derogación',
};

export function legalMilestones(change: Change) {
  const legalDates = change.milestones ?? [
    { kind: 'approval' as const, date: change.approvedOn, references: change.approvalReferences ?? [] },
    { kind: 'publication' as const, date: change.publishedOn, references: [] },
    { kind: 'entryIntoForce' as const, date: change.effectiveOn, references: [] },
    ...(change.repealedOn ? [{ kind: 'repeal' as const, date: change.repealedOn, references: [] }] : []),
  ];
  return legalDates.map(({ kind, date, references }) => ({ kind, date, references, label: milestones[kind] }));
}

export function timelineFor(change: Change) {
  return [
    ...legalMilestones(change),
    ...(change.documentedActions ?? []).map((action) => ({
      kind: action.role, date: action.eventOn, references: action.references,
      label: action.role === 'initiative' ? 'Iniciativa legislativa' : 'Ejecución',
    })),
    ...change.votes.map((vote) => ({
      kind: 'vote', date: vote.date, references: [vote.reference], label: vote.stage ? voteStages[vote.stage] : 'Votación parlamentaria',
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));
}

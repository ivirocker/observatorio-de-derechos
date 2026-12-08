import { readFile } from 'node:fs/promises';
import { congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { explainCongressRecord } from '../../shared/data/congress-explanations.ts';
import { congressReviewTask } from './congress-review.ts';

type ReviewState = { reviewState?: string; nextEligibleOn?: string | null; lastReviewedOn?: string | null; lastCountedOn?: string | null };
export type AuditStates = Readonly<Record<string, ReviewState>>;
export type ProductivityCandidate = { id: string; date: string; title: string; dossier: string | null; scope: 'included' | 'pending' | 'excluded'; action: 'scope-review' | 'source-needed' | 'enrich' | 'no-essential-detail-task' | 'excluded'; aiEligible: boolean; scopeReason: string; documentarySources: string[]; newEvidenceOn: string | null; auditor: 'eligible-for-triage' | 'deferred' | 'already-reviewed-today' | 'possible-new-material' | 'not-applicable' };

export async function loadAuditStates(): Promise<AuditStates> {
  const value = JSON.parse(await readFile('docs/DAILY_AUDIT_STATE.json','utf8'));
  if (value.schemaVersion !== 1 || !value.reviewStateByIdentity || typeof value.reviewStateByIdentity !== 'object' || Array.isArray(value.reviewStateByIdentity)) throw Error('Memoria del Auditor incompatible.');
  return value.reviewStateByIdentity as AuditStates;
}

// Dates of actual additions only; a re-download or timestamp alone is not material evidence.
export function materialEvidenceDay(row: CongressRegisterVote): string | null {
  const additions = (row.documentaryUpdates ?? []).filter(update => update.kinds.some(kind => ['object','amendment','groups','tallies'].includes(kind))).map(update => update.on);
  if (row.firstRecordedOn && (row.publicationExcerpt || (row.initiativeObject && row.initiativeUrl && !row.subsection.length))) additions.push(row.firstRecordedOn);
  return additions.sort().at(-1) ?? null;
}

export function auditorTriage(state: ReviewState | undefined, today: string, evidenceDay: string | null): ProductivityCandidate['auditor'] {
  if (state?.lastCountedOn === today || state?.lastReviewedOn === today) return 'already-reviewed-today';
  if (evidenceDay && state?.lastReviewedOn && evidenceDay > state.lastReviewedOn && evidenceDay <= today) return 'possible-new-material';
  if (state?.nextEligibleOn && state.nextEligibleOn > today) return 'deferred';
  if (state?.reviewState?.startsWith('closed')) return 'deferred';
  return 'eligible-for-triage';
}

/** Read-only triage. No automatic admissions, legal findings, or audit counters. */
export function congressProductivity(rows: readonly CongressRegisterVote[], today: string, states: AuditStates = {}) {
  const candidates: ProductivityCandidate[] = [];
  for (const row of rows) {
    const id = congressSourceKey(row.url)?.id;
    if (!id) throw Error('Identidad oficial ausente.');
    const decision = registerScope(row);
    const scope = decision.state;
    const aiEligible = scope === 'included' && Boolean(congressReviewTask(row));
    const material = Boolean(row.publicationExcerpt || (row.initiativeObject && row.initiativeUrl && !row.subsection.length));
    const action = scope === 'excluded' ? 'excluded' : scope === 'pending' ? (material ? 'scope-review' : 'source-needed') :
      explainCongressRecord(row).detailPending && !row.aiExcerpt ? (aiEligible ? 'enrich' : 'source-needed') : 'no-essential-detail-task';
    const newEvidenceOn = materialEvidenceDay(row);
    candidates.push({ id, date: row.date, title: row.title, dossier: row.dossier, scope, action, aiEligible, scopeReason: decision.reason,
      documentarySources: [...new Set([row.detailUrl,row.initiativeUrl,row.publicationExcerpt?.url,...(row.publicationUrls ?? [])].filter((url): url is string => Boolean(url)))], newEvidenceOn,
      auditor: scope === 'excluded' ? 'not-applicable' : auditorTriage(states[id],today,newEvidenceOn) });
  }
  candidates.sort((a,b) => (b.newEvidenceOn ?? '').localeCompare(a.newEvidenceOn ?? '') || b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  const counts = { included: 0, pending: 0, excluded: 0, scopeReview: 0, sourceNeeded: 0, enrich: 0, deferred: 0, possibleNewMaterial: 0 };
  for (const item of candidates) {
    counts[item.scope]++;
    if (item.action === 'scope-review') counts.scopeReview++;
    if (item.action === 'source-needed') counts.sourceNeeded++;
    if (item.action === 'enrich') counts.enrich++;
    if (item.auditor === 'deferred' || item.auditor === 'already-reviewed-today') counts.deferred++;
    if (item.auditor === 'possible-new-material') counts.possibleNewMaterial++;
  }
  return { day: today, counts, candidates };
}

/** One newly evidenced task at most; leave a slot for rotation, preserving the existing maximum of two. */
export function prioritizeCongressAi(candidates: readonly ProductivityCandidate[], today: string, rotate: (ids: readonly string[], day: string, limit: number) => string[], limit = 2): string[] {
  const eligible = candidates.filter(item => item.aiEligible);
  const cap = Math.max(0, Math.min(2,limit));
  if (!cap) return [];
  const recent = eligible.filter(item => item.newEvidenceOn === today).sort((a,b) => a.id.localeCompare(b.id));
  const priority = rotate(recent.map(item=>item.id),today,1);
  return [...priority,...rotate(eligible.filter(item => !priority.includes(item.id)).map(item => item.id),today,cap-priority.length)];
}

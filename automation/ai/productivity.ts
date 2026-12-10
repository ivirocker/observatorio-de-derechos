import { readFile } from 'node:fs/promises';
import { congressSourceKey, type CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { registerScope } from '../../shared/data/congress-scope.ts';
import { explainCongressRecord } from '../../shared/data/congress-explanations.ts';
import { congressReviewTask } from './congress-review.ts';

type ReviewState = { reviewState?: string; nextEligibleOn?: string | null; lastReviewedOn?: string | null; lastCountedOn?: string | null; sourceDeferralUntil?: string; activePending?: boolean };
export type AuditStates = Readonly<Record<string, ReviewState>>;
export type ProductivityCandidate = { id: string; date: string; title: string; dossier: string | null; scope: 'included' | 'pending' | 'excluded'; action: 'scope-review' | 'source-needed' | 'enrich' | 'no-essential-detail-task' | 'excluded'; aiEligible: boolean; scopeReason: string; documentarySources: string[]; sourceDeferralUntil: string | null; activeAuditPending: boolean; checklist: string[]; voteEvidence: {sha256:string; tallies:CongressRegisterVote['tallies']; groups:CongressRegisterVote['groups']; byAssent:CongressRegisterVote['byAssent']}; newEvidenceOn: string | null; auditor: 'eligible-for-triage' | 'deferred' | 'already-reviewed-today' | 'possible-new-material' | 'not-applicable' };

export async function loadAuditStates(read = () => readFile('docs/DAILY_AUDIT_STATE.json','utf8')): Promise<AuditStates> {
  const value = JSON.parse(await read());
  if (value?.schemaVersion !== 1 || !value.reviewStateByIdentity || typeof value.reviewStateByIdentity !== 'object' || Array.isArray(value.reviewStateByIdentity)) throw Error('Memoria del Auditor incompatible.');
  const states: Record<string, ReviewState> = {...value.reviewStateByIdentity};
  for (const [id, state] of Object.entries(states)) {
    if (!state || typeof state !== 'object' || Array.isArray(state) ||
      (state.reviewState !== undefined && typeof state.reviewState !== 'string') ||
      [state.nextEligibleOn, state.lastReviewedOn, state.lastCountedOn].some(date =>
        date != null && (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)))) {
      throw new Error('Estado operativo incompatible: ' + id);
    }
  }
  const sourceDeferrals: unknown = value.acquisitionCandidateQueue?.candidates;
  if (Array.isArray(sourceDeferrals)) for (const candidate of sourceDeferrals) {
    if (typeof candidate?.identity !== 'string' || !/^congreso-\d+-\d{8}-s\d+-v\d+$/.test(candidate.identity)) continue;
    const date = candidate.blockedSourceRetry?.nextEligibleOn;
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) states[candidate.identity] = {...states[candidate.identity],sourceDeferralUntil:date};
  }
  const pending: unknown = value.fichaPolicyMigration?.activePending;
  if (Array.isArray(pending)) for (const candidate of pending) {
    if (typeof candidate?.identity === 'string' && /^congreso-\d+-\d{8}-s\d+-v\d+$/.test(candidate.identity)) states[candidate.identity] = {...states[candidate.identity],activePending:true};
  }
  return states;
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
    const checklist: string[] = [];
    if (scope === 'pending') checklist.push('confirmar-relevancia-y-acto-exacto','cotejar-situacion-juridica','preparar-explicacion-y-colectivos');
    if (scope !== 'excluded' && row.byAssent !== 'yes') {
      if (Object.values(row.tallies).some(value=>value===null)) checklist.push('cotejar-recuento');
      if (!row.groups.length) checklist.push('cotejar-grupos');
    }
    if (action === 'source-needed') checklist.push('recuperar-documento-esencial');
    if (action === 'enrich') checklist.push('validar-extracto-documental');
    const state = states[id];
    candidates.push({ id, date: row.date, title: row.title, dossier: row.dossier, scope, action, aiEligible, scopeReason: decision.reason,
      documentarySources: [...new Set([row.detailUrl,row.initiativeUrl,row.publicationExcerpt?.url,...(row.publicationUrls ?? [])].filter((url): url is string => Boolean(url)))], newEvidenceOn,
      sourceDeferralUntil: state?.sourceDeferralUntil && state.sourceDeferralUntil > today ? state.sourceDeferralUntil : null,
      activeAuditPending: Boolean(state?.activePending), checklist,
      voteEvidence: {sha256:row.sha256,tallies:row.tallies,groups:row.groups,byAssent:row.byAssent},
      auditor: scope === 'excluded' ? 'not-applicable' : auditorTriage(state,today,newEvidenceOn) });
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

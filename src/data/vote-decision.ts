import type { CongressVote } from './congress-votes';

/** Formal vote outcome remains immutable. The public decision describes the act's consequence. */
export const returnRuleSource = 'https://www.congreso.es/es/cem/tit5';
export const projectReturnQuestion = 'Devolver el proyecto al Gobierno, no aprobarlo.';
export const voteDecisionLabels = {
  approved: 'Aprobada', rejected: 'Rechazada', continues: 'Devolución rechazada (tramitación)',
  other: 'Otro resultado', unknown: 'Resultado pendiente de documentar',
} as const;
export type VoteDecision = keyof typeof voteDecisionLabels;

export function isProjectReturn(vote: CongressVote): boolean {
  if ('inventory' in vote.record && vote.record.inventory.stage === 'return-amendment') return true;
  // Only an explicit return amendment to a project, not every amendment to the entirety.
  const text = 'register' in vote.record
    ? [vote.record.register.subject, ...vote.record.register.subsection].join(' ')
    : vote.subject;
  return /enmiendas? a la totalidad de devoluci[oó]n\s+(?:al|del)\s+proyecto de ley/i.test(text);
}

export function hasDocumentedDecision(vote: CongressVote): boolean {
  if (vote.outcome !== 'approved' && vote.outcome !== 'rejected') return false;
  if (vote.explanation?.fact?.outcome === vote.outcome) return true;
  if ('inventory' in vote.record) return vote.record.inventory.outcome === vote.outcome
    && vote.record.inventory.verification.status === 'verified';
  return false;
}

export function voteActKind(vote: CongressVote) {
  const record = 'inventory' in vote.record ? vote.record.inventory : undefined;
  const legacy = 'legacy' in vote.record ? vote.record.legacy : undefined;
  const scope = vote.explanation?.scope ?? '';
  if (scope.startsWith('Inicio de tramitación')
    || (record?.stage === 'procedural' && /toma en consideraci[oó]n/i.test(record.subject))) return 'consideration';
  if (scope.startsWith('Tramitación urgente como ley')
    || (record?.stage === 'procedural' && /tramitaci[oó]n como proyecto de ley/i.test(record.subject))) return 'bill-procedure';
  if (scope.startsWith('Convalidación de un decreto-ley') || record?.stage === 'ratification' || legacy?.stage === 'ratification') return 'ratification';
  if (scope.startsWith('Votación de cambios concretos') || record?.stage === 'partial') return 'amendment';
  return undefined;
}

export function voteDecision(vote: CongressVote): { outcome: VoteDecision; label: string; formalLabel?: string; consequence?: string } {
  if (isProjectReturn(vote)) {
    if (vote.outcome === 'approved') return {
      outcome: 'rejected', label: 'Proyecto rechazado', formalLabel: 'Devolución aprobada',
      consequence: 'La devolución aprobada impidió que el proyecto continuara su tramitación. El proyecto quedó rechazado (art. 112.4 del Reglamento del Congreso); esta votación no modificó por sí sola la legislación vigente.',
    };
    if (vote.outcome === 'rejected') return {
      outcome: 'continues', label: 'Devolución rechazada (tramitación)', formalLabel: 'Devolución rechazada',
      consequence: 'Se rechazó la enmienda de devolución: este acto no impidió que continuara la tramitación del proyecto. No equivale a su aprobación definitiva ni acredita su vigencia o el resultado de otras votaciones.',
    };
  }
  const act = voteActKind(vote);
  if (vote.outcome === 'approved' && hasDocumentedDecision(vote) && (act === 'consideration' || act === 'bill-procedure')) {
    return { outcome: 'approved', label: 'Tramitación iniciada' };
  }
  return { outcome: vote.outcome, label: vote.outcome === 'unknown' && 'register' in vote.record ? 'Recuento oficial' : voteDecisionLabels[vote.outcome] };
}

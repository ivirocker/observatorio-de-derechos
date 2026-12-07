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
  return { outcome: vote.outcome, label: vote.outcome === 'unknown' && 'register' in vote.record ? 'Recuento oficial' : voteDecisionLabels[vote.outcome] };
}

import type { ParliamentaryInitiative } from '../model/parliamentary-inventory.ts';

type Effect = ParliamentaryInitiative['effects'][number];
export type MaterialEffect = Effect['materialEffect'];
export type ProposalResult =
  | 'expansion-approved' | 'expansion-rejected' | 'restriction-approved' | 'restriction-rejected'
  | 'mixed-modification' | 'pending-proposal' | 'non-binding' | 'other-documented' | 'undetermined';

function aggregate(values: readonly MaterialEffect[]): MaterialEffect {
  if (values.includes('mixed') || (values.includes('expansion') && values.includes('restriction'))) return 'mixed';
  if (!values.length || values.includes('undetermined')) return 'undetermined';
  if (values.includes('expansion')) return 'expansion';
  if (values.includes('restriction')) return 'restriction';
  if (values.includes('unchanged')) return 'unchanged';
  return 'no-direct-effect';
}

// La decisión parlamentaria no determina por sí sola el efecto sobre los derechos.
// La fecha y el efecto efectivo se acreditan de manera independiente.
export function classifyInitiative(initiative: ParliamentaryInitiative) {
  const { outcome, binding, legalStatus } = initiative;
  if (initiative.verification.status !== 'verified') {
    return { outcome, materialEffect: 'undetermined' as const, proposalResult: 'undetermined' as const };
  }
  let materialEffect: MaterialEffect = 'undetermined';
  if (binding === 'non-binding' || binding === 'procedural' || legalStatus === 'not-enacted' ||
      legalStatus === 'not-yet-effective') {
    materialEffect = 'no-direct-effect';
  } else if (binding === 'binding' && (['in-force', 'partly-in-force', 'repealed', 'expired'].includes(legalStatus) ||
      (legalStatus === 'unknown' && initiative.entryIntoForce.date !== null &&
        initiative.entryIntoForce.date <= initiative.verification.reviewedOn))) {
    // La vigencia actual indeterminada no borra un efecto histórico acreditado.
    materialEffect = aggregate(initiative.effects.map((effect) => effect.materialEffect));
  }

  let proposalResult: ProposalResult = 'undetermined';
  if (binding === 'non-binding') proposalResult = 'non-binding';
  else if (outcome === 'pending') proposalResult = 'pending-proposal';
  else if (binding === 'binding') {
    const proposed = aggregate(initiative.effects.map((effect) => effect.proposedDirection));
    if (outcome === 'approved' || outcome === 'rejected') {
      if (proposed === 'mixed') proposalResult = 'mixed-modification';
      else if (proposed === 'expansion') proposalResult = outcome === 'approved' ? 'expansion-approved' : 'expansion-rejected';
      else if (proposed === 'restriction') proposalResult = outcome === 'approved' ? 'restriction-approved' : 'restriction-rejected';
    } else if (outcome === 'lapsed' || outcome === 'withdrawn' || outcome === 'other') {
      proposalResult = 'other-documented';
    }
  }
  return { outcome, materialEffect, proposalResult };
}

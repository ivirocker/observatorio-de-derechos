import type { Change } from '../../shared/model/catalog.ts';
import { classifyImpact } from '../../shared/analysis/impact.ts';

export function impactLabel(change: Change): string {
  return change.impactAssessment ?? (change.scopedImpacts ? 'Pendiente de evaluación' : classifyImpact(change.impactEffects));
}

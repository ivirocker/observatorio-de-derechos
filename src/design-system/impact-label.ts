import type { Change } from '../../shared/model/catalog.ts';
import { classifyImpact } from '../../shared/analysis/impact.ts';

export function impactLabel(change: Change): string {
  return change.assessment?.classification ?? classifyImpact(change.impactEffects);
}

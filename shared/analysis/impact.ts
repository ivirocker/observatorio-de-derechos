import type { Effect } from '../model/catalog.ts';

export type ImpactClass = 'Ganancia' | 'Pérdida' | 'Mixto' | 'Pendiente de evaluación';

export function classifyDirections(expands: boolean, restricts: boolean, incomplete = false): ImpactClass {
  if (expands && restricts) return 'Mixto';
  if (incomplete) return 'Pendiente de evaluación';
  if (expands) return 'Ganancia';
  if (restricts) return 'Pérdida';
  return 'Pendiente de evaluación';
}

export function classifyImpact(effects: readonly Effect[]): ImpactClass {
  return classifyDirections(
    effects.some(({ direction }) => direction === 'ampliación'),
    effects.some(({ direction }) => direction === 'restricción'),
  );
}

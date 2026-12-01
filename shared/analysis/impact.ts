import type { Effect } from '../model/catalog.ts';

export function classifyImpact(effects: readonly Effect[]): 'Ganancia' | 'Pérdida' | 'Mixto' | 'Pendiente de evaluación' {
  const expands = effects.some(({ direction }) => direction === 'ampliación');
  const restricts = effects.some(({ direction }) => direction === 'restricción');
  if (expands && restricts) return 'Mixto';
  if (expands) return 'Ganancia';
  if (restricts) return 'Pérdida';
  return 'Pendiente de evaluación';
}

import type { ComparisonValue } from '../../shared/model/comparison.ts';

type Quantity = Extract<ComparisonValue, { kind: 'quantity' }>;

export function comparisonDelta(before: ComparisonValue, after: ComparisonValue | null): Quantity | null {
  if (before.kind !== 'quantity' || after?.kind !== 'quantity' || before.unit !== after.unit || before.basis !== after.basis) return null;
  return { ...after, amount: after.amount - before.amount };
}

const unitLabels = { minute: 'horas', hour: 'horas', day: 'días', week: 'semanas', month: 'meses',
  year: 'años', 'eur-cent': '€', 'basis-point': 'puntos porcentuales', person: 'personas' };
const number = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2, signDisplay: 'exceptZero' });

export function comparisonNumber({ amount, unit, basis }: Quantity) {
  const scale = unit === 'minute' ? 60 : unit === 'basis-point' || unit === 'eur-cent' ? 100 : 1;
  return number.format(amount / scale) + ' ' + unitLabels[unit] + ' · ' + basis;
}

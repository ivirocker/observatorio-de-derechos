import { count, text } from '../validation/fields.ts';
import { objectOf, oneOf, tagged } from '../validation/schema.ts';
import type { Infer } from '../validation/schema.ts';

export const dimensions = [
  'leave-duration', 'access-requirements', 'amount', 'deadline', 'coverage', 'beneficiaries',
  'obligations', 'restrictions', 'exceptions', 'guarantees', 'legal-protection',
] as const;

export const dimensionLabels: Record<typeof dimensions[number], string> = {
  'leave-duration': 'Duración de permisos',
  'access-requirements': 'Requisitos de acceso',
  amount: 'Cuantías',
  deadline: 'Plazos',
  coverage: 'Cobertura',
  beneficiaries: 'Beneficiarios',
  obligations: 'Obligaciones',
  restrictions: 'Restricciones',
  exceptions: 'Excepciones',
  guarantees: 'Garantías',
  'legal-protection': 'Protección jurídica',
};

const units = ['minute', 'hour', 'day', 'week', 'month', 'year', 'eur-cent', 'basis-point', 'person'] as const;
export const comparisonValue = tagged('kind', {
  quantity: objectOf({ kind: oneOf('quantity'), amount: count, unit: oneOf(...units), basis: text }),
  presence: objectOf({ kind: oneOf('presence'), state: oneOf('present', 'absent') }),
  description: objectOf({ kind: oneOf('description'), text }),
});

export type ComparisonValue = Infer<typeof comparisonValue>;

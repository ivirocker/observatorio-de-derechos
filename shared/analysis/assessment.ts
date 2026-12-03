import { classifyDirections } from './impact.ts';
import type { ImpactClass } from './impact.ts';
import type { LegalAnalysis, RightsChange, StructuredComparison, Verification } from '../model/dataset.ts';

type Direction = 'expansion' | 'restriction' | 'unchanged';
type Observation = NonNullable<StructuredComparison['before']>;
type Situation = Pick<StructuredComparison, 'articleId' | 'dimension' | 'scope' | 'before' | 'after'>;

export interface AssessedEffect {
  id: string;
  collectiveIds: string[];
  status: Verification['status'];
  documentaryStatus: Verification['status'];
  direction: Direction | null;
  comparison: Situation | null;
  method: 'deterministic' | 'editorial';
  justification: string;
  evidenceIds: string[];
}

interface Classification {
  classification: ImpactClass;
  interpretation: 'delimited' | 'partial' | 'pending';
  justification: string;
  evidenceIds: string[];
}

export interface ChangeAssessment extends Classification {
  effects: AssessedEffect[];
  byCollective: (Classification & { collectiveId: string; effectIds: string[] })[];
}

function references(...lists: readonly (readonly string[])[]): string[] {
  return [...new Set(lists.flat())];
}

function quantitativeDirection(order: number, increasingBenefits: boolean): Direction {
  if (order === 0) return 'unchanged';
  return (order > 0) === increasingBenefits ? 'expansion' : 'restriction';
}

function compare(row: StructuredComparison, before: Observation['value'], after: Observation['value']): Direction | null {
  if (row.rule === 'editorial') {
    return before.kind === 'description' && after.kind === 'description' ? row.editorialDirection : null;
  }
  if (row.rule === 'higher-benefits' || row.rule === 'lower-benefits') {
    if (before.kind !== 'quantity' || after.kind !== 'quantity' || before.unit !== after.unit || before.basis !== after.basis) return null;
    return quantitativeDirection(after.amount - before.amount, row.rule === 'higher-benefits');
  }
  if (before.kind !== 'presence' || after.kind !== 'presence') return null;
  return quantitativeDirection(Number(after.state === 'present') - Number(before.state === 'present'), row.rule === 'presence-benefits');
}

function assessComparison(row: StructuredComparison, canAssess: boolean): AssessedEffect {
  const { id, articleId, collectiveIds, dimension, scope, verification, before, after } = row;
  const base = { id, collectiveIds, documentaryStatus: verification.status,
    method: row.rule === 'editorial' ? 'editorial' as const : 'deterministic' as const };
  if (!canAssess || verification.status !== 'verified' || !before || !after) {
    return {
      ...base, status: verification.status === 'verified' ? 'pending' : verification.status,
      direction: null, comparison: { articleId, dimension, scope, before: null, after: null }, evidenceIds: verification.evidenceIds,
      justification: verification.status === 'verified' ? 'Faltan observaciones comparables.' : verification.reason,
    };
  }
  const direction = compare(row, before.value, after.value);
  return {
    ...base, status: direction === null ? 'pending' : 'verified', direction,
    comparison: { articleId, dimension, scope, before, after },
    justification: direction === null ? 'Las observaciones tienen unidades, bases o tipos incompatibles para la regla elegida. ' + row.justification : row.justification,
    evidenceIds: references(before.evidenceIds, after.evidenceIds, verification.evidenceIds),
  };
}

function previousEffects(analysis: LegalAnalysis): AssessedEffect[] {
  return analysis.impacts.map(({ id, collectiveIds, direction, verification, statement }) => {
    const confirmed = analysis.verification.status === 'verified' && verification.status === 'verified' && statement &&
      direction !== 'undetermined';
    return {
      id, collectiveIds, method: 'editorial', comparison: null, documentaryStatus: verification.status,
      status: confirmed ? 'verified' : verification.status === 'verified' ? 'pending' : verification.status,
      direction: confirmed ? direction : null,
      justification: confirmed ? statement.text : verification.status === 'verified' ? 'Falta una valoración editorial acreditada.' : verification.reason,
      evidenceIds: references(verification.evidenceIds, confirmed ? statement.evidenceIds : []),
    };
  });
}

function summarize(effects: readonly AssessedEffect[], incomplete: boolean, fallback: string[], pendingReason: string): Classification {
  const expands = effects.some(({ direction }) => direction === 'expansion');
  const restricts = effects.some(({ direction }) => direction === 'restriction');
  const unresolved = incomplete || effects.some(({ status }) => status === 'pending' || status === 'ambiguous');
  const hasEvaluatedEffects = effects.some(({ status }) => status === 'verified');
  const interpretation = unresolved ? (hasEvaluatedEffects ? 'partial' : 'pending') : 'delimited';
  const classification = classifyDirections(expands, restricts, unresolved);
  const reasons = {
    Ganancia: 'Los efectos direccionales acreditados amplían derechos o reducen cargas en el ámbito evaluado.',
    Pérdida: 'Los efectos direccionales acreditados restringen derechos o añaden cargas en el ámbito evaluado.',
    Mixto: 'Hay efectos acreditados en direcciones distintas.' + (unresolved ? ' También quedan efectos por evaluar.' : ''),
    'Pendiente de evaluación': unresolved ? pendingReason : 'La comparación disponible no acredita una ampliación ni una restricción.',
  };
  const evidenceIds = references(...effects.map((effect) => effect.evidenceIds));
  return { classification, interpretation, justification: reasons[classification], evidenceIds: evidenceIds.length ? evidenceIds : fallback };
}

export function assessChange(change: RightsChange, analysis?: LegalAnalysis): ChangeAssessment {
  const fallback = references(change.before?.evidenceIds ?? [], change.after?.evidenceIds ?? [], change.verification.evidenceIds);
  const canAssess = change.verification.status === 'verified' && analysis?.verification.status === 'verified';
  const effects = !analysis || change.verification.status !== 'verified' ? [] : analysis.comparisons
    ? analysis.comparisons.map((row) => assessComparison(row, canAssess)) : previousEffects(analysis);
  const pendingReason = analysis && analysis.verification.status !== 'verified'
    ? analysis.verification.reason : 'Faltan comparaciones concluyentes para parte del ámbito evaluado.';
  const byCollective = change.collectiveIds.map((collectiveId) => {
    const scoped = effects.filter(({ collectiveIds }) => collectiveIds.includes(collectiveId));
    const incomplete = !scoped.length || !canAssess;
    return { collectiveId, effectIds: scoped.map(({ id }) => id), ...summarize(scoped, incomplete, fallback, pendingReason) };
  });
  const uncovered = !byCollective.length || byCollective.some(({ effectIds }) => effectIds.length === 0);
  return { ...summarize(effects, uncovered || !canAssess, fallback, pendingReason), effects, byCollective };
}

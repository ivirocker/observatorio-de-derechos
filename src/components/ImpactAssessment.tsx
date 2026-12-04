import { useId } from 'react';
import { EvidenceLink } from './EvidenceLink';
import { dimensionLabels } from '../../shared/model/comparison.ts';
import type { ComparisonValue } from '../../shared/model/comparison.ts';
import type { Change, Evidence } from '../../shared/model/catalog.ts';

const number = new Intl.NumberFormat('es-ES');
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const units = { minute: 'minutos', hour: 'horas', day: 'días', week: 'semanas', month: 'meses', year: 'años', person: 'personas' };
const documentaryLabels = { verified: 'Documentación verificada', pending: 'Documentación pendiente',
  ambiguous: 'Documentación ambigua', 'not-applicable': 'Documentación no aplicable' };

export const interpretationLabels = {
  delimited: 'Evaluación acotada al alcance descrito',
  partial: 'Evaluación parcial',
  pending: 'Evaluación sin resolver',
};

export function describeComparisonValue(value: ComparisonValue): string {
  if (value.kind === 'description') return value.text;
  if (value.kind === 'presence') return value.state === 'present' ? 'Presente' : 'Ausente';
  if (value.unit === 'eur-cent') return euros.format(value.amount / 100) + ' · ' + value.basis;
  if (value.unit === 'basis-point') return number.format(value.amount / 100) + ' % · ' + value.basis;
  return number.format(value.amount) + ' ' + units[value.unit] + ' · ' + value.basis;
}

export function EvidenceLinks({ sources, ids }: { sources: readonly Evidence[]; ids: readonly string[] }) {
  return sources.filter(({ id }) => ids.includes(id)).map((source) => <EvidenceLink key={source.id} source={source} />);
}

export function impactTone(classification: string) {
  const tones: Record<string, string> = {
    Ganancia: 'gain', Ampliación: 'gain', expansion: 'gain', Pérdida: 'loss', Restricción: 'loss', restriction: 'loss',
    Mixto: 'mixed', mixed: 'mixed', 'Pendiente de evaluación': 'pending', undetermined: 'pending',
    'Ampliación de derechos': 'gain', 'Reducción de derechos': 'loss', 'Impacto mixto': 'mixed', 'Impacto indeterminado': 'pending',
  };
  return tones[classification];
}

export function ImpactAssessment({ change, sources, detailed = false }: { change: Change; sources: readonly Evidence[]; detailed?: boolean }) {
  const heading = useId();
  const { assessment, scopedImpacts } = change;
  if (!assessment && !detailed) return null;
  const assessments = assessment?.byCollective ?? [];
  const scoped = scopedImpacts?.length ? (
    <ul className="evidence-list">
      {scopedImpacts.map(({ id, collectives, status, documentaryStatus, direction, comparison, method, explanation, references }) => (
        <li key={id}>
          <strong>{comparison ? dimensionLabels[comparison.dimension] : collectives.join(', ')}</strong>
          <span>{documentaryLabels[documentaryStatus]}</span>
          <span>{status === 'Verificado' ? direction : status === 'Ambiguo' ? 'Pendiente por ambigüedad' : status} · {method === 'deterministic' ? 'Regla determinista' : 'Valoración jurídica'}</span>
          {comparison && <p>{comparison.article}. {comparison.scope} · {collectives.join(', ')}</p>}
          {comparison?.before && comparison.after ? (
            <dl className="comparison">
              <div className="comparison-panel"><dt>Antes</dt>
                <dd><p>{describeComparisonValue(comparison.before.value)}</p><EvidenceLinks sources={sources} ids={comparison.before.evidenceIds} /></dd>
              </div>
              <div className="comparison-panel"><dt>Después</dt>
                <dd><p>{describeComparisonValue(comparison.after.value)}</p><EvidenceLinks sources={sources} ids={comparison.after.evidenceIds} /></dd>
              </div>
            </dl>
          ) : <EvidenceLinks sources={sources} ids={references} />}
          <p>{explanation}</p>
        </li>
      ))}
    </ul>
  ) : null;
  return (
    <section aria-labelledby={heading} className={detailed ? 'right-section' : undefined}>
      <h2 id={heading}>Impacto por colectivo</h2>
      {detailed && change.collectives.length > 0 && <p>{change.collectives.join(', ')}</p>}
      {assessments.length > 0 && <ul className={detailed ? 'right-effect-list' : 'evidence-list'}>
        {assessments.map((entry) => (
          <li key={entry.collectiveId}>
            <strong>{entry.name}</strong>
            <span className={detailed ? 'right-badge' : undefined} data-tone={detailed ? impactTone(entry.classification) : undefined}>{entry.classification}</span>
            <span>{interpretationLabels[entry.interpretation]}</span>
            <p>{entry.justification}</p>
            {detailed ? <div className="source-links"><EvidenceLinks sources={sources} ids={entry.evidenceIds} /></div> :
              <EvidenceLinks sources={sources} ids={entry.evidenceIds} />}
          </li>
        ))}
      </ul>}
      {detailed && !assessments.length && <p>Evaluación por colectivo pendiente de documentación.</p>}
      {detailed && scoped ? <details className="right-disclosure"><summary>Ver comparaciones y justificaciones</summary>{scoped}</details> : scoped}
    </section>
  );
}

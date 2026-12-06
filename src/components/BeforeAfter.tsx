import { useId } from 'react';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { EvidenceLinks, impactTone } from './ImpactAssessment';
import { impactLabel } from '../design-system/impact-label';

export function ReadingComparison({ before, proposed, resulting, sources, resultTone }: {
  before: Change['before'] | null; proposed: Change['before'] | null; resulting: Change['after'] | null;
  sources: readonly Evidence[]; resultTone?: string;
}) {
  const stages = [['Antes', before], ['Propuesta', proposed], ['Resultado real', resulting]] as const;
  const heading = useId();
  if (stages.filter(([, statement]) => Boolean(statement)).length < 2) return null;
  return <section className="right-section" aria-labelledby={heading}>
    <h2 id={heading}>Antes, propuesta y resultado real</h2>
    <div className="right-comparison">
      {stages.map(([label, statement], index) => statement && <section key={label} className="right-stage" aria-label={label}
        data-tone={statement && index === 2 ? resultTone : undefined} data-pending={!statement || undefined}>
        <h3>{label}</h3>
        <p>{statement?.text ?? 'Pendiente de documentación.'}</p>
        {statement && sources.some(({ id }) => statement.references.includes(id)) &&
          <details className="right-disclosure"><summary>Fuentes de esta etapa</summary>
            <div className="source-links"><EvidenceLinks sources={sources} ids={statement.references} /></div>
          </details>}
      </section>)}
    </div>
  </section>;
}

export function BeforeAfter({ change, sources, detailed = false }: { change: Change; sources: readonly Evidence[]; detailed?: boolean }) {
  if (detailed) {
    const proposals = change.documentedActions?.filter(({ role }) => role === 'initiative') ?? [];
    const proposed = proposals.length ? {
      text: 'Contenido de la propuesta pendiente de documentación. ' + proposals.map(({ actor, text }) => `${actor}. ${text}`).join(' '),
      references: proposals.flatMap(({ references }) => references),
    } : null;
    return <ReadingComparison before={change.before} proposed={proposed} resulting={change.after} sources={sources} resultTone={impactTone(impactLabel(change))} />;
  }
  const columns = [{ label: 'Antes', statement: change.before }, { label: 'Después', statement: change.after }];
  return (
    <section aria-labelledby="comparison-heading">
      <h2 id="comparison-heading">Antes y después</h2>
      <p className="comparison-context">
        {change.affectedArticles.join(', ')} <span aria-hidden="true">/</span> Entrada en vigor documentada <time dateTime={change.effectiveOn}>{formatDate(change.effectiveOn)}</time>
      </p>
      <p>Comparación histórica de las redacciones asociadas al cambio documentado.</p>
      <div className="comparison">
        {columns.map(({ label, statement }) => (
          <div className="comparison-panel" key={label}>
            <h3>{label}</h3>
            <p>{statement.text}</p>
            <div className="source-links">
              {sources.some(({ id }) => statement.references.includes(id))
                ? <EvidenceLinks sources={sources} ids={statement.references} />
                : <p>Pendiente de enlazar la evidencia de esta redacción.</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

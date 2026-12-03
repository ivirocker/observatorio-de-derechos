import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { EvidenceLinks } from './ImpactAssessment';

export function BeforeAfter({ change, sources }: { change: Change; sources: readonly Evidence[] }) {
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

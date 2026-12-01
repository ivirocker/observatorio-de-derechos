import { classifyImpact } from '../../shared/analysis/impact.ts';
import type { Change } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { detailPath } from '../navigation/routes';

export function ChangeCard({ change }: { change: Change }) {
  return (
    <article className="change-card">
      <div className="card-meta">
        <span className="category">{change.category}</span>
        <time dateTime={change.publishedOn}>{formatDate(change.publishedOn)}</time>
      </div>
      <h3><a href={detailPath(change.id)}>{change.title}</a></h3>
      <p>{change.summary}</p>
      <dl className="card-facts">
        <div><dt>Referencia oficial</dt><dd>{change.legalReference}</dd></div>
        <div><dt>Impacto jurídico</dt><dd>{classifyImpact(change.impactEffects)}</dd></div>
      </dl>
    </article>
  );
}

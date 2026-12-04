import { impactLabel } from '../design-system/impact-label';
import type { Change } from '../../shared/model/catalog.ts';
import { shortDate } from '../design-system/format';
import { detailPath } from '../navigation/routes';

export function ChangeCard({ change }: { change: Change }) {
  return (
    <article className="change-card">
      <div className="card-meta">
        <span className="category">{change.category}</span>
        <time dateTime={change.publishedOn}>{shortDate(change.publishedOn)}</time>
      </div>
      <h3><a href={detailPath(change.id)}>{change.title}</a></h3>
      <p>{change.summary}</p>
      <p className="initiative-collectives">{change.collectives.join(', ')}</p>
      <div className="card-facts">
        <span translate="no">{change.legalReference}</span>
        <span className="status-chip">{impactLabel(change)}</span>
        <span>{change.validity}</span>
        <span>Verificación documental</span>
      </div>
    </article>
  );
}

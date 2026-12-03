import type { Catalog } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { detailPath } from '../navigation/routes';

export function EditorialHistory({ catalog, from, to }: { catalog: Catalog; from?: string; to?: string }) {
  const { history, release } = catalog;
  const selected = (date: string) => (!from || date >= from) && (!to || date <= to);
  const updates = history?.updates.filter(({ recordedOn }) => selected(recordedOn)) ?? [];
  const corrections = history?.corrections.filter(({ recordedOn }) => selected(recordedOn)) ?? [];
  const titles = new Map(release.changes.map(({ id, title }) => [id, title]));
  const operations = { amend: 'Rectificación', merge: 'Fusión', split: 'División', withdraw: 'Retirada' };
  const resources = (ids: readonly string[]) => ids.length > 0 && <ul className="linked-records">
    {ids.map((id) => titles.has(id) && <li key={id}><a href={detailPath(id)}>{titles.get(id)}</a></li>)}
  </ul>;

  return (
    <>
      {updates.length > 0 ? <ul className="evidence-list">
        {updates.map(({ id, recordedOn, dataVersion, summary, changeIds }) => (
          <li key={id}>
            <strong>Actualización {dataVersion}</strong>
            <span><time dateTime={recordedOn}>{formatDate(recordedOn)}</time></span>
            <p>{summary}</p>
            {resources(changeIds)}
          </li>
        ))}
      </ul> : <p>No constan cambios de fichas en el intervalo consultado.</p>}
      {corrections.length > 0 ? <ul className="evidence-list">
        {corrections.map(({ id, operation, recordedOn, reason, successorIds }) => (
          <li key={id}>
            <strong>{operations[operation]}</strong>
            <span><time dateTime={recordedOn}>{formatDate(recordedOn)}</time></span>
            <p>{reason}</p>
            {resources(successorIds)}
          </li>
        ))}
      </ul> : <p>No constan correcciones {from ? 'en este intervalo' : 'en el corte vigente'}.</p>}
    </>
  );
}

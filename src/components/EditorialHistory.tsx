import { useEffect, useState } from 'react';
import type { Catalog } from '../../shared/model/catalog.ts';
import { historyPath } from '../../shared/model/dataset.ts';
import { readEditorialHistory, type HistoryEntry } from '../data/editorial-history';
import { readPublicSupplement } from '../data/public-supplement';
import { formatDate } from '../design-system/format';
import { detailPath } from '../navigation/routes';

export function EditorialHistory({ catalog, from, to, includeArchive = true }: {
  catalog: Catalog; from?: string; to?: string; includeArchive?: boolean;
}) {
  const { history, release } = catalog;
  const [result, setResult] = useState<{ version: string; attempt: number; archive: HistoryEntry[] | null }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!includeArchive) return;
    const controller = new AbortController();
    const accept = (archive: HistoryEntry[] | null) => {
      if (!controller.signal.aborted) setResult({ version: catalog.manifest.dataVersion, attempt, archive });
    };
    void readEditorialHistory(catalog, (path) => readPublicSupplement(path, controller.signal)).then(accept, () => accept(null));
    return () => controller.abort();
  }, [catalog, attempt, includeArchive]);
  const archive = result?.version === catalog.manifest.dataVersion && result.attempt === attempt ? result.archive : undefined;
  const failure = archive === null;
  const selected = (date: string) => (!from || date >= from) && (!to || date <= to);
  const current = history ? [{ version: release.dataVersion, ...history }] : [];
  const editions = includeArchive ? (archive ?? current) : current;
  const complete = !includeArchive || Boolean(archive);
  const updates = editions.flatMap((entry) => entry.updates).filter(({ recordedOn }) => selected(recordedOn));
  const corrections = editions.flatMap((entry) => entry.corrections.map((row) => ({ ...row, version: entry.version })))
    .filter(({ recordedOn }) => selected(recordedOn));
  const titles = new Map(release.changes.map(({ id, title }) => [id, title]));
  const operations = { amend: 'Rectificación', merge: 'Fusión', split: 'División', withdraw: 'Retirada' };
  const resources = (ids: readonly string[]) => {
    const active = ids.filter((id) => titles.has(id));
    return active.length > 0 && <ul className="linked-records">
      {active.map((id) => <li key={id}><a href={detailPath(id)}>{titles.get(id)}</a></li>)}
    </ul>;
  };

  return (
    <>
      {!complete && !failure && <p role="status">Cargando el historial de cortes…</p>}
      {includeArchive && failure && <p role="alert">No se pudo cargar el archivo. Se muestra el corte vigente.{' '}
        <button type="button" className="button" onClick={() => setAttempt((value) => value + 1)}>Reintentar historial</button>
      </p>}
      {updates.length > 0 ? <ul className="evidence-list">
        {updates.map(({ id, recordedOn, dataVersion, summary, changeIds }) => (
          <li key={id}>
            <strong>Actualización {dataVersion}</strong>
            <span><time dateTime={recordedOn}>{formatDate(recordedOn)}</time></span>
            <p>{summary}</p>
            {resources(changeIds)}
            <a href={import.meta.env.BASE_URL + 'data/' + historyPath(dataVersion)}>Registro del corte {dataVersion}</a>
          </li>
        ))}
      </ul> : complete && <p>No constan cambios de fichas en el intervalo consultado.</p>}
      {corrections.length > 0 ? <ul className="evidence-list">
        {corrections.map(({ id, operation, recordedOn, reason, previousChangeId, successorIds, version, verification }) => (
          <li key={id}>
            <strong>{operations[operation]}</strong>
            <span><time dateTime={recordedOn}>{formatDate(recordedOn)}</time></span>
            <p>{reason}</p>
            <p>Registro anterior <code>{previousChangeId}</code>.</p>
            {resources(successorIds)}
            <a href={import.meta.env.BASE_URL + 'data/' + historyPath(version)}>Corrección en el corte {version}</a>
            {release.evidence.filter((entry) => verification.evidenceIds.includes(entry.id)).map((entry) => (
              <a key={entry.id} href={entry.url}>{entry.title}</a>
            ))}
          </li>
        ))}
      </ul> : complete && <p>No constan correcciones {from ? 'en este intervalo' : 'en el historial consultado'}.</p>}
    </>
  );
}

import { formatNumber } from '../design-system/format';

export type CountRow = { label: string; count: number };

export function DataBars({ rows, axisLabel, href }: { rows: readonly CountRow[]; axisLabel: string; href?: (label: string) => string }) {
  const max = Math.max(1, ...rows.map(({ count }) => count));
  return (
    <div className="data-bars">
      <ol className="bar-rows" aria-label={axisLabel}>
        {rows.map(({ label, count }) => (
          <li key={label}>
            {href ? <a href={href(label)}>{label}</a> : <span>{label}</span>}
            <span className="bar-track" aria-hidden="true"><span style={{ width: (100 * count / max) + '%' }} /></span>
            <strong>{formatNumber(count)}<span className="visually-hidden">{count === 1 ? ' ficha' : ' fichas'}</span></strong>
          </li>
        ))}
      </ol>
      <details className="table-disclosure">
        <summary>Ver tabla de datos</summary>
        <table className="data-table">
          <thead><tr><th scope="col">{axisLabel}</th><th scope="col">Fichas publicadas</th></tr></thead>
          <tbody>{rows.map(({ label, count }) => <tr key={label}><th scope="row">{label}</th><td>{formatNumber(count)}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}

import type { LegalStatusItem } from '../data/vote-legal-status';
import { legalStatusDisplayLabel } from '../data/vote-legal-status';
import { formatDate } from '../design-system/format';
import { sourceLabel } from '../data/readable-sources';

export function LegalStatusOverview({ items }: { items: readonly LegalStatusItem[] }) {
  return <section className="vote-legal-overview" aria-labelledby="vote-legal-heading">
    <h2 id="vote-legal-heading">Situación jurídica de la medida</h2>
    <p className="vote-source-note">Distinta del resultado de la votación. Estado según la última revisión documental disponible.</p>
    {items.map((item,index) => <article className="vote-legal-item" key={item.title + index}>
      <div className="vote-legal-head"><span className="vote-legal-label" data-legal={item.status}>{legalStatusDisplayLabel(item)}</span><span className="vote-legal-scope">{item.scope}</span></div>
      {item.reviewedOn && <p className="vote-source-note">Revisión jurídica: <time dateTime={item.reviewedOn}>{formatDate(item.reviewedOn)}</time></p>}
      <p className="vote-legal-title">{item.title}</p>
      {item.status !== 'unknown' && <p>{item.note}</p>}
      {item.status === 'unknown' && <p>Vigencia no confirmada. La aprobación parlamentaria no acredita por sí sola la entrada en vigor.</p>}
      {item.dates.length > 0 && <dl className="vote-legal-dates">{item.dates.map(({label,date}) => <div key={label + date}><dt>{label}</dt><dd><time dateTime={date}>{formatDate(date)}</time></dd></div>)}</dl>}
      {!!item.uncertainties?.length && <details className="right-disclosure"><summary>Alcance y cuestiones pendientes</summary><ul>{item.uncertainties.map(note => <li key={note}>{note}</li>)}</ul></details>}
      {item.sources.length > 0 && <details className="right-disclosure"><summary>Fuentes de la situación jurídica</summary><ul>{item.sources.map((url,i) => <li key={url}><a href={url}>{sourceLabel(url)} · {i+1}</a></li>)}</ul></details>}
    </article>)}
  </section>;
}

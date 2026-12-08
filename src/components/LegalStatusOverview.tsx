import type { ReactNode } from 'react';
import type { LegalStatusItem } from '../data/vote-legal-status';
import { legalStatusDisplayLabel } from '../data/vote-legal-status';

const normalize = (text: string) => text.trim().replace(/\s+/g,' ');

export function LegalStatusOverview({ items, alreadyShown, summaryStatus, children }: { items: readonly LegalStatusItem[]; alreadyShown: readonly string[]; summaryStatus: string; children?: ReactNode }) {
  const seen = new Set(alreadyShown.map(normalize));
  const showOnce = (text: string) => {
    const key = normalize(text);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  };
  return <section className="vote-legal-overview" aria-labelledby="vote-legal-heading">
    <h2 id="vote-legal-heading">Qué pasó después</h2>
    {items.map((item,index) => {
      const status = legalStatusDisplayLabel(item);
      const note = item.status === 'unknown'
        ? 'Vigencia no confirmada. La aprobación parlamentaria no acredita por sí sola la entrada en vigor.'
        : item.note;
      const limits = item.uncertainties?.filter(showOnce) ?? [];
      return <article className="vote-legal-item" key={item.title + index}>
        {status !== summaryStatus && <div className="vote-legal-head"><span className="vote-legal-label" data-legal={item.status}>{status}</span></div>}
        <p className="vote-legal-title">{item.title}</p>
        {item.scope && <p className="vote-source-note">{item.scope}</p>}
        {showOnce(note) && <p>{note}</p>}
        {limits.length > 0 && <ul className="vote-legal-limits">{limits.map(text=><li key={text}>{text}</li>)}</ul>}
      </article>;
    })}
    {children}
  </section>;
}

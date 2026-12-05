import { voteTopics, type VoteTopic } from '../../shared/model/vote-topics.ts';
import { formatNumber } from '../design-system/format';

// Curated citizen-facing shortcuts, not a ranking of political importance.
const shortcuts = [
  { id: 'laboral', label: 'Empleo', icon: 'M8 7V4h8v3 M3 7h18v13H3z M3 12l9 3 9-3 M10 13h4v3h-4z' },
  { id: 'pensiones', label: 'Pensiones', icon: 'M4 5h16v14H4z M4 9h16 M8 15h4 M15 15h1' },
  { id: 'autonomos', label: 'Autónomos', icon: 'M4 10l2-6h12l2 6 M4 10h16v3a3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0z M6 16v5h12v-5 M10 21v-5h4v5' },
  { id: 'vivienda', label: 'Vivienda', icon: 'M3 11l9-8 9 8 M5 10v11h14V10 M10 21v-7h4v7' },
  { id: 'sanitarios', label: 'Sanidad', icon: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z' },
  { id: 'educativos', label: 'Educación', icon: 'M3 5h5a4 4 0 0 1 4 4v12a4 4 0 0 0-4-4H3z M21 5h-5a4 4 0 0 0-4 4v12a4 4 0 0 1 4-4h5z' },
  { id: 'familia-y-conciliacion', label: 'Familia', icon: 'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M16 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M2 20v-3a6 6 0 0 1 10-4 6 6 0 0 1 10 4v3z M12 14v6' },
  { id: 'justicia', label: 'Justicia', icon: 'M12 3v18 M7 21h10 M3 7h18 M6 7l-4 8h8z M18 7l-4 8h8z' },
  { id: 'internacional', label: 'Internacional', icon: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z' },
] as const satisfies readonly { id: VoteTopic; label: string; icon: string }[];

export function TopicQuickAccess({ selected, counts, recent, onSelect }: {
  selected: VoteTopic | ''; counts: ReadonlyMap<string, number>; recent: ReadonlyMap<VoteTopic, number>; onSelect: (id: VoteTopic | '') => void;
}) {
  return <section className="topic-shortcuts" aria-labelledby="topic-shortcuts-heading">
    <div className="topic-shortcuts-heading">
      <h2 id="topic-shortcuts-heading">Explora por temas</h2>
      {selected && <button className="topic-clear" type="button" onClick={() => onSelect('')}>Quitar tema</button>}
    </div>
    <div className="topic-shortcuts-grid" role="group" aria-label="Accesos rápidos por tema">
      {shortcuts.map(({ id, label, icon }) => {
        const count = counts.get(id) ?? 0;
        const newCount = recent.get(id) ?? 0;
        return <button key={id} type="button" className="topic-shortcut" aria-pressed={selected === id}
          aria-label={voteTopics[id] + ' (' + formatNumber(count) + ')' + (newCount ? ', ' + formatNumber(newCount) + ' recientes' : '')} data-topic={id}
          onClick={() => onSelect(selected === id ? '' : id)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={icon} /></svg>
          <span className="topic-shortcut-label">{label}</span>
          <span className="topic-shortcut-count" aria-hidden="true">{formatNumber(count)}</span>
          {newCount > 0 && <span className="topic-recent" aria-hidden="true">{formatNumber(newCount)} recientes</span>}
        </button>;
      })}
    </div>
    <p className="topic-recent-guide">Recientes: votaciones celebradas en los últimos 7 días (incluido hoy). No incluye actos antiguos incorporados ahora al catálogo.</p>
  </section>;
}

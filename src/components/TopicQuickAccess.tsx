import { useRef } from 'react';
import { voteTopics, voteTopicEntries, type VoteTopic } from '../../shared/model/vote-topics.ts';
import { formatNumber } from '../design-system/format';

const icons = {
  '': 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  laboral: 'M8 7V4h8v3 M3 7h18v13H3z M3 12l9 3 9-3 M10 13h4v3h-4z',
  pensiones: 'M4 5h16v14H4z M4 9h16 M8 15h4 M15 15h1',
  autonomos: 'M4 10l2-6h12l2 6 M4 10h16v3a3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0 3 3 0 0 1-4 0z M6 16v5h12v-5 M10 21v-5h4v5',
  vivienda: 'M3 11l9-8 9 8 M5 10v11h14V10 M10 21v-7h4v7',
  sanitarios: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  educativos: 'M3 5h5a4 4 0 0 1 4 4v12a4 4 0 0 0-4-4H3z M21 5h-5a4 4 0 0 0-4 4v12a4 4 0 0 1 4-4h5z',
  'familia-y-conciliacion': 'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M16 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M2 20v-3a6 6 0 0 1 10-4 6 6 0 0 1 10 4v3z M12 14v6',
  justicia: 'M12 3v18 M7 21h10 M3 7h18 M6 7l-4 8h8z M18 7l-4 8h8z',
  internacional: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M2 12h20 M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z',
  'proteccion-social': 'M12 21S3 15 3 9a4 4 0 0 1 9-2 4 4 0 0 1 9 2c0 6-9 12-9 12z M8 12h8 M12 8v8',
  infancia: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 3c-3 2-1 5 1 4 M8 11h.1 M16 11h.1 M8 15q4 4 8 0',
  'igualdad-y-no-discriminacion': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M7 9h10 M7 15h10',
  'derechos-ciudadanos': 'M5 3h11l3 3v15H5z M16 3v4h3 M8 11h8 M8 15h8 M8 18h4',
  colectivos: 'M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M6 21v-3a6 6 0 0 1 12 0v3z M2 11a3 3 0 0 1 3-5 M22 11a3 3 0 0 0-3-5 M2 18v-2a4 4 0 0 1 3-4 M22 18v-2a4 4 0 0 0-3-4',
  'fiscales-y-economicos': 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M15 7a5 5 0 1 0 0 10 M7 11h6 M7 14h5',
  consumidores: 'M4 8h16l-2 13H6z M9 9V6a3 3 0 0 1 6 0v3',
  transparencia: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  inmigracion: 'M3 3h9v18H3z M9 12h12 M17 8l4 4-4 4',
  seguridad: 'M12 3l8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6z M8 12l3 3 5-6',
  medioambientales: 'M20 3C10 3 4 7 4 14a6 6 0 0 0 6 6c7 0 10-7 10-17z M3 21l11-11',
  energia: 'M13 2L5 14h6l-1 8 9-13h-6z',
  transporte: 'M4 17V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10z M4 10h16 M7 17l-2 4 M17 17l2 4 M7 14h1 M16 14h1',
  digitales: 'M3 4h18v12H3z M12 16v4 M7 20h10 M8 8l-2 2 2 2 M16 8l2 2-2 2',
  cultura: 'M3 6l12-3v11a3 3 0 0 1-6 0 M3 6v11a3 3 0 1 0 6 0V5 M15 11h4l2 3-2 3h-4',
  instituciones: 'M2 9l10-6 10 6z M4 21h16 M3 18h18 M6 9v9 M10 9v9 M14 9v9 M18 9v9',
  rural: 'M4 21h16 M12 21V9 M12 15c-5 0-8-3-8-7 5 0 8 3 8 7z M12 12c0-5 3-8 8-8 0 5-3 8-8 8z',
  pendiente: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3 M12 17h.1',
} satisfies Record<VoteTopic | '', string>;


const quick = [
  ['laboral','Empleo'], ['pensiones','Pensiones'], ['autonomos','Autónomos'],
  ['vivienda','Vivienda'], ['sanitarios','Sanidad'], ['educativos','Educación'],
  ['familia-y-conciliacion','Familia'], ['justicia','Justicia'], ['internacional','Internacional'],
] as const satisfies readonly (readonly [VoteTopic,string])[];
const otherTopics = [['', 'Todos los temas'], ...voteTopicEntries.filter(([id]) => !quick.some(([shortcut]) => shortcut === id))] as const;

type TopicChoice = VoteTopic | '';
type TopicOptions = {
  selected: TopicChoice; counts: ReadonlyMap<string, number>; recent: ReadonlyMap<VoteTopic, number>;
  total: number; onSelect: (id: TopicChoice) => void;
};

function TopicIcon({ id }: { id: TopicChoice }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={icons[id]}/></svg>;
}

function TopicButton({ id, label, selected, counts, recent, total, onSelect }: TopicOptions & { id: TopicChoice; label: string }) {
  const count = id ? counts.get(id) ?? 0 : total;
  const newCount = id ? recent.get(id) ?? 0 : 0;
  const description = (id ? voteTopics[id] : label) + ' (' + formatNumber(count) + ')' +
    (newCount ? ', ' + formatNumber(newCount) + ' recientes' : '');
  return <button type="button" className="topic-shortcut" aria-pressed={selected === id}
    aria-label={description} data-topic={id} onClick={() => onSelect(id)}>
    <TopicIcon id={id}/>
    <span className="topic-shortcut-label">{label}</span>
    <span className="topic-shortcut-count" aria-hidden="true">{formatNumber(count)}</span>
    {newCount > 0 && <span className="topic-recent" aria-hidden="true">{formatNumber(newCount)} recientes</span>}
  </button>;
}

export function TopicDropdown(props: TopicOptions) {
  const { selected, counts, total, onSelect } = props;
  const panel = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  function choose(id: TopicChoice) {
    onSelect(id);
    if (panel.current) panel.current.open = false;
    trigger.current?.focus({ preventScroll: true });
  }
  return <details className="topic-picker" ref={panel}>
    <summary ref={trigger}><span className="topic-picker-kicker">Temas</span>
      <span className="topic-picker-current" data-topic-current={selected}>
        <TopicIcon id={selected}/>
        <span>{selected ? voteTopics[selected] : 'Todos los temas'}</span>
        <span className="topic-picker-count">({formatNumber(selected ? counts.get(selected) ?? 0 : total)})</span>
      </span>
    </summary>
    <div className="topic-picker-content">
      <section className="topic-shortcuts" aria-labelledby="topic-shortcuts-heading">
        <div className="topic-shortcuts-heading">
          <h2 id="topic-shortcuts-heading">Accesos rápidos</h2>
          {selected && <button className="topic-clear" type="button" onClick={() => choose('')}>Quitar tema</button>}
        </div>
        <div className="topic-shortcuts-grid" role="group" aria-labelledby="topic-shortcuts-heading">
          {quick.map(([id,label]) => <TopicButton key={id} id={id} label={label} {...props} onSelect={() => choose(selected === id ? '' : id)}/>)}
        </div>
      </section>
      <section aria-labelledby="topic-picker-heading">
        <h2 className="topic-picker-heading" id="topic-picker-heading">Resto de temas</h2>
        <div className="topic-picker-grid" role="group" aria-labelledby="topic-picker-heading">
          {otherTopics.map(([id,label]) => <TopicButton key={id} id={id} label={label} {...props} onSelect={choose}/>)}
        </div>
      </section>
      <p className="topic-recent-guide">Los recuentos respetan los demás filtros. Una votación puede pertenecer a varios temas.</p>
      <p className="topic-recent-guide">Recientes: votaciones celebradas en los últimos 7 días (incluido hoy). No incluye actos antiguos incorporados ahora al catálogo.</p>
    </div>
  </details>;
}

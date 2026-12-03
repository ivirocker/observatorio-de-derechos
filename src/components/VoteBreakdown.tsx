import type { Evidence, Vote } from '../../shared/model/catalog.ts';
import { formatNumber } from '../design-system/format';
import { EvidenceLinks } from './ImpactAssessment';

function number(value: number | null) {
  return value === null ? 'Sin dato' : formatNumber(value);
}

export function VoteBreakdown({ vote, evidence }: { vote: Vote; evidence: readonly Evidence[] }) {
  if (!vote.groups?.length) return null;
  return <details>
    <summary>Ver desglose por grupo</summary>
    <p>Detalle de los grupos documentados en el acta.</p>
    <ul className="evidence-list">{vote.groups.map((group) => (
      <li key={group.name}>
        <strong>{group.name}</strong>
        <dl className="vote-tallies">
          <div><dt>A favor</dt><dd>{number(group.for)}</dd></div>
          <div><dt>En contra</dt><dd>{number(group.against)}</dd></div>
          <div><dt>Abstenciones</dt><dd>{number(group.abstentions)}</dd></div>
        </dl>
        <EvidenceLinks sources={evidence} ids={group.references} />
      </li>
    ))}</ul>
  </details>;
}

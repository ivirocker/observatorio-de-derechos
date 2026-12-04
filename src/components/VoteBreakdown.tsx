import type { Evidence, Vote } from '../../shared/model/catalog.ts';
import { formatNumber } from '../design-system/format';
import { EvidenceLinks } from './ImpactAssessment';

function voteCount(value: number | null) {
  return value === null ? 'Sin dato' : formatNumber(value);
}

type VoteCounts = { cast: number | null; for: number | null; against: number | null; abstentions: number | null;
  other?: number | null; notCast?: number | null };

export function VoteTally({ tallies }: { tallies: VoteCounts }) {
  const { cast, for: inFavour, against, abstentions, other, notCast } = tallies;
  const directions = [['A favor', inFavour], ['En contra', against], ['Abstenciones', abstentions]] as const;
  return <div className="right-tally">
    <dl className="right-vote-bars" aria-label="Recuento por sentido de voto">
      {directions.map(([label, count]) => <div key={label}>
        <dt>{label}</dt><dd>{voteCount(count)}</dd>
        {cast !== null && cast > 0 && count !== null && <meter aria-hidden="true" min={0} max={cast} value={count} />}
      </div>)}
    </dl>
    <dl className="right-participation">
      <div><dt>Votos emitidos</dt><dd>{voteCount(cast)}</dd></div>
      {notCast !== undefined && <div><dt>No votaron</dt><dd>{voteCount(notCast)}</dd></div>}
      {other !== undefined && <div><dt>Otros votos</dt><dd>{voteCount(other)}</dd></div>}
    </dl>
  </div>;
}

export function VoteBreakdown({ vote, evidence, detailed = false }: { vote: Vote; evidence: readonly Evidence[]; detailed?: boolean }) {
  if (!vote.groups?.length && !detailed) return null;
  return <>
    <details className={detailed ? 'right-disclosure' : undefined}>
      <summary>Ver desglose por grupo</summary>
      {vote.groups?.length ? <>
        <p>Recuento de los grupos documentados en el acta. Las afiliaciones corresponden a la fecha de la votación. El recuento pertenece al grupo completo.</p>
        <ul className="evidence-list">{vote.groups.map((group) => <li key={group.name}>
          <strong>{group.name}</strong>
          <dl className="vote-tallies">
            <div><dt>A favor</dt><dd>{voteCount(group.for)}</dd></div>
            <div><dt>En contra</dt><dd>{voteCount(group.against)}</dd></div>
            <div><dt>Abstenciones</dt><dd>{voteCount(group.abstentions)}</dd></div>
          </dl>
          <EvidenceLinks sources={evidence} ids={group.references} />
          {group.parties.length > 0 && <>
            <p>Partidos vinculados al grupo en esa fecha · {group.parties.join(', ')}</p>
            <EvidenceLinks sources={evidence} ids={group.affiliationReferences} />
          </>}
        </li>)}</ul>
      </> : <p>Recuento por grupo pendiente de documentación.</p>}
    </details>
    {detailed && <>
      <details className="right-disclosure"><summary>Votos por partido</summary><p>Recuento por partido pendiente de documentación.</p></details>
      <details className="right-disclosure"><summary>Votos individuales</summary><p>Votos individuales pendientes de documentación.</p></details>
    </>}
  </>;
}

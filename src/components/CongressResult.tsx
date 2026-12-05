import { readableSourceUrls } from '../data/readable-sources';
import type { CongressVote } from '../data/congress-votes';
import { congressGroupDisplayLabel } from '../data/congress-groups';
import { voteOutcomes } from '../data/views';
import { formatNumber } from '../design-system/format';

const directions = [
  ['for', 'A favor'], ['against', 'En contra'], ['abstentions', 'Abstenciones'],
] as const;

export function VoteOutcome({ vote }: { vote: CongressVote }) {
  const { outcome } = vote;
  const isReturn = 'inventory' in vote.record && vote.record.inventory.stage === 'return-amendment';
  const label = isReturn && (outcome === 'approved' || outcome === 'rejected') ? 'Devolución ' + voteOutcomes[outcome].toLowerCase()
    : outcome === 'unknown' && 'register' in vote.record ? 'Recuento oficial' : voteOutcomes[outcome];
  return <span className="vote-outcome" data-outcome={outcome}>
    {label}
  </span>;
}

export function CongressTally({ tallies }: Pick<CongressVote, 'tallies'>) {
  const total = directions.reduce((sum, [key]) => sum + (tallies[key] ?? 0), 0);
  return <dl className="congress-tally" aria-label="Recuento por sentido de voto">
    {directions.map(([key, label]) => <div key={key} data-direction={key}>
      <dt>{label}</dt><dd data-missing={tallies[key] === null ? true : undefined}>{tallies[key] === null ? 'Sin dato' : formatNumber(tallies[key])}</dd>
      {total > 0 && tallies[key] !== null && <meter aria-hidden="true" min={0} max={total} value={tallies[key]} />}
    </div>)}
  </dl>;
}

export function CongressGroups({ groups }: Pick<CongressVote, 'groups'>) {
  const sorted = groups.map((group) => ({ ...group, label: congressGroupDisplayLabel(group.label) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'es'));
  const sources = readableSourceUrls(sorted.flatMap((group) => group.sources ?? []));
  return <section className="congress-groups" aria-labelledby="vote-groups-heading">
    <h2 id="vote-groups-heading">Votos por grupo parlamentario</h2>
    {sorted.length ? <><p className="vote-group-guide">Cada columna indica el número de votos de ese grupo. Un cero significa que no hubo votos en ese sentido; «Sin dato» indica que no consta el recuento.</p><table aria-label="Recuento por grupo parlamentario">
      <thead><tr><th scope="col">Grupo</th>{directions.map(([key, label]) =>
        <th key={key} scope="col" data-direction={key} aria-label={label}>{key === 'abstentions' ? <>
          <span className="group-abstentions-full">{label}</span>
          <abbr className="group-abstentions-short" title={label}>Abst.</abbr>
        </> : label}</th>)}</tr></thead>
      <tbody>{sorted.map(({ id, label, tallies }) => <tr key={id}>
        <th scope="row">{label}</th>
        {directions.map(([key]) => <td key={key} data-direction={key}>
          {tallies[key] === null ? <span className="group-vote-missing">Sin dato</span> :
            <span className={tallies[key] > 0 ? 'group-vote-count' : undefined}>{formatNumber(tallies[key])}</span>}
        </td>)}
      </tr>)}</tbody>
    </table></> : <p>Aún no hay un recuento por grupo documentado para esta votación.</p>}
    {sources.length === 1 && <p><a href={sources[0]}>Fuente del recuento por grupo</a></p>}
    {sources.length > 1 && <ul className="source-links">{sources.map((url) =>
      <li key={url}><a href={url}>Fuente del recuento de {sorted.filter((group) => readableSourceUrls(group.sources ?? []).includes(url)).map(({ label }) => label).join(', ')}</a></li>)}</ul>}
  </section>;
}

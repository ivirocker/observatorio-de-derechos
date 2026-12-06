import { readableSourceUrls } from '../data/readable-sources';
import type { CongressVote } from '../data/congress-votes';
import { congressGroupDisplayLabel, congressGroupFilterKey } from '../data/congress-groups';
import { voteDecision } from '../data/vote-decision';
import { formatNumber } from '../design-system/format';
import { voteDirections as directions, voteDistribution, type VoteTallies } from '../data/vote-distribution';

const percentage = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

function VoteDistributionBar({ tallies, compact = false }: { tallies: VoteTallies; compact?: boolean }) {
  const distribution = voteDistribution(tallies);
  if (!distribution) return null;
  return <svg className={compact ? 'vote-distribution-bar group-distribution-bar' : 'vote-distribution-bar'} viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    {distribution.segments.filter(segment => segment.count > 0).map(segment => <rect key={segment.key} data-direction={segment.key} x={segment.start} y="0" width={segment.width} height="8" />)}
  </svg>;
}

export function VoteOutcome({ vote }: { vote: CongressVote }) {
  const decision = voteDecision(vote);
  return <span className="vote-decision" data-formal-outcome={vote.outcome}>
    <span className="vote-outcome" data-outcome={decision.outcome}>{decision.label}</span>
    {decision.formalLabel && <span className="vote-formal-outcome">{decision.formalLabel}</span>}
  </span>;
}

export function CongressTally({ tallies, detailed = false }: Pick<CongressVote, 'tallies'> & { detailed?: boolean }) {
  const distribution = voteDistribution(tallies);
  const incomplete = directions.some(([key]) => tallies[key] === null);
  return <div className="congress-tally-panel">
    {detailed && distribution && <p className="vote-distribution-note">{formatNumber(distribution.total)} votos contabilizados entre los tres sentidos.</p>}
    <VoteDistributionBar tallies={tallies} />
    <dl className="congress-tally" aria-label="Recuento por sentido de voto">
      {directions.map(([key, label], index) => <div key={key} data-direction={key}>
        <dt>{label}</dt><dd data-missing={tallies[key] === null ? true : undefined}>{tallies[key] === null ? 'Sin dato' : formatNumber(tallies[key])}</dd>
        {detailed && distribution && <dd className="vote-percentage">{percentage.format(distribution.segments[index]!.percent)} %</dd>}
      </div>)}
    </dl>
    {detailed && <p className="vote-distribution-note">{incomplete ? 'Recuento incompleto: no se calcula un porcentaje ni se dibuja una barra proporcional.' :
      distribution ? 'Porcentajes sobre la suma de a favor, en contra y abstenciones; no sobre el total de escaños. Los colores identifican el sentido del voto, no si una medida es buena o mala.' :
      'No hay votos numéricos positivos con los que calcular porcentajes.'}</p>}
  </div>;
}

export function CongressGroups({ groups, seats, identity }: Pick<CongressVote, 'groups' | 'seats' | 'identity'>) {
  const sorted = groups.map((group) => {
    const documented = seats?.[congressGroupFilterKey(group.label)];
    const cast = directions.reduce((sum, [key]) => sum + (group.tallies[key] ?? 0), 0);
    return { ...group, seats: documented !== undefined && documented >= cast ? documented : undefined,
      label: congressGroupDisplayLabel(group.label) };
  }).sort((a, b) => (b.seats ?? -1) - (a.seats ?? -1) || a.label.localeCompare(b.label, 'es'));
  const documentedOrder = sorted.some(group => group.seats !== undefined);
  const missingSeats = sorted.some(group => group.seats === undefined);
  const unknownGroup = sorted.some(group => group.label === 'Grupo sin identificar');
  const documentedNewMembers = identity === 'congreso-14-20200204-s5-v3' || identity === 'congreso-14-20200204-s5-v4' || identity === 'congreso-14-20200204-s5-v6';
  const suspensionSource = identity === 'congreso-15-20260127-s156-v1'
    ? 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion156/20260127/Votacion001/VOT_20260127153132.pdf'
    : identity === 'congreso-15-20260127-s156-v2'
      ? 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion156/20260127/Votacion002/VOT_20260127153135.pdf'
      : undefined;
  const sources = readableSourceUrls(sorted.flatMap((group) => group.sources ?? []));
  return <section className="congress-groups" aria-labelledby="vote-groups-heading">
    <h2 id="vote-groups-heading">Votos por grupo parlamentario</h2>
    {sorted.length ? <><p className="vote-group-guide">{documentedOrder
      ? 'Orden de mayor a menor por escaños en la fecha de la votación, incluidos quienes no votaron. Los empates se ordenan alfabéticamente.'
      : 'Composición de esta fecha no documentada: se muestra el orden alfabético, no un ranking por votos.'}
      {documentedOrder && missingSeats && ' Las filas sin representación documentada aparecen al final.'}</p>
      {unknownGroup && <p className="vote-group-guide">{documentedNewMembers ? <>Los dos votos a favor sin grupo corresponden a Rosa María Medel Pérez y María del Carmen Pita Cárdenes. Tomaron posesión el 4 de febrero de 2020 y su alta en el Grupo Confederal de Unidas Podemos consta el 5 de febrero. Se conservan fuera del recuento por grupos de ese día. <a href="https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-30.PDF#page=5">Consultar altas oficiales (BOCG)</a>.</> : 'Los votos de «Grupo sin identificar» están incluidos en el resultado total, pero su adscripción no consta en el registro utilizado. No se atribuyen a ningún grupo ni partido sin evidencia adicional.'}</p>}
      {identity === 'congreso-14-20200211-s6-v10' && <p className="vote-group-guide">El resultado oficial registra 345 votos emitidos y 5 personas que no votaron. El listado nominal contiene 347 registros: los 345 votos emitidos y 2 personas identificadas que no votaron. No se asignan las otras tres a ningún grupo sin evidencia. Las cifras de escaños se limitan a la composición documentada en el listado. <a href="https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion006/20200211/Votacion010/VOT_20201204105928.pdf">Consultar acta nominal oficial</a>.</p>}
      {suspensionSource && <p className="vote-group-guide">El acta nominal incluye a José Luis Ábalos Meco (Grupo Mixto) entre quienes no votaron y anota su suspensión de derechos y deberes parlamentarios por acuerdo de la Mesa de 10 de diciembre de 2025. No se contabiliza como abstención ni se altera la composición registrada. <a href={suspensionSource}>Consultar anotación del acta oficial</a>.</p>}
      <p className="vote-group-guide">Cada barra representa la distribución de los tres sentidos dentro de su grupo, no el tamaño del grupo. Las columnas muestran los recuentos exactos. Un cero significa que no hubo votos en ese sentido; «Sin dato» significa que no consta el recuento. Sin recuento completo no se dibuja la barra.</p><table aria-label="Recuento por grupo parlamentario">
      <thead><tr><th scope="col">Grupo</th>{directions.map(([key, label]) =>
        <th key={key} scope="col" data-direction={key} aria-label={label}>{key === 'abstentions' ? <>
          <span className="group-abstentions-full">{label}</span>
          <abbr className="group-abstentions-short" title={label}>Abst.</abbr>
        </> : label}</th>)}</tr></thead>
      <tbody>{sorted.map(({ id, label, tallies }) => <tr key={id}>
        <th scope="row">{label}<VoteDistributionBar tallies={tallies} compact /></th>
        {directions.map(([key]) => <td key={key} data-direction={key}><span className="group-mobile-direction" aria-hidden="true">{directions.find(direction=>direction[0]===key)?.[1]}</span>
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

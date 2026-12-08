import { readableSourceUrls } from '../data/readable-sources';
import type { CongressVote } from '../data/congress-votes';
import { congressGroupDisplayLabel, congressGroupFilterKey } from '../data/congress-groups';
import { voteDecision } from '../data/vote-decision';
import { formatNumber } from '../design-system/format';
import { voteDirections as directions, voteDistribution, type VoteTallies } from '../data/vote-distribution';

const percentage = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

// Only the audited rolls with 349 entries; do not infer vacancies for other votes.
const documentedVacancyVotes = new Set([
  'congreso-14-20220125-s146-v1',
  'congreso-14-20220125-s146-v3',
  'congreso-14-20220125-s146-v5',
  'congreso-14-20220201-s147-v3',
  'congreso-14-20220203-s149-v1',
  'congreso-14-20220203-s149-v2',
  'congreso-14-20220609-s186-v68',
  'congreso-14-20220825-s196-v2',
  'congreso-14-20230124-s230-v1',
  'congreso-14-20230124-s230-v3',
  'congreso-14-20230214-s234-v1',
  'congreso-14-20230518-s262-v1',
  'congreso-14-20230518-s262-v2',
  'congreso-14-20230518-s262-v4',
  'congreso-14-20230518-s262-v7',
]);

const groupGuideUrls = {
  newMembers: 'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-30.PDF#page=5',
  membershipChanges: 'https://www.congreso.es/es/busqueda-de-publicaciones?_publicaciones_id_texto=BOCG-14-D-40.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal',
  nominalEuthanasia: 'https://www.congreso.es/webpublica/opendata/votaciones/Leg14/Sesion006/20200211/Votacion010/VOT_20201204105928.pdf',
  vacancy: 'https://www.congreso.es/eu/busqueda-de-publicaciones?_publicaciones_id_texto=BOCG-14-D-357.CODI.&_publicaciones_legislatura=XIV&_publicaciones_mode=mostrarTextoIntegro&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal',
  vacancyRuling: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-3940',
  legislatureEnd: 'https://www.congreso.es/ca/publicaciones-organo?_publicaciones_id_texto=BOCG-15-CG-A-15.CODI.&_publicaciones_legislatura=XV&_publicaciones_mode=mostrarTextoIntegro&_publicaciones_texto=&p_p_id=publicaciones&p_p_lifecycle=0&p_p_mode=view&p_p_state=normal',
  groupTransfer: 'https://www.congreso.es/public_oficiales/L14/CONG/BOCG/D/BOCG-14-D-250.PDF#page=6',
};
export function congressGroupGuide({groups, identity}: Pick<CongressVote,'groups'|'identity'>) {
  const newMembers = groups.some(group=>congressGroupDisplayLabel(group.label)==='Grupo sin identificar') &&
    ['congreso-14-20200204-s5-v3','congreso-14-20200204-s5-v4','congreso-14-20200204-s5-v6'].includes(identity??'');
  const euthanasia = identity === 'congreso-14-20200211-s6-v10';
  const vacancy = identity !== undefined && documentedVacancyVotes.has(identity);
  const documentedTransfer = ['congreso-14-20210318-s85-v1','congreso-14-20210318-s85-v11','congreso-14-20210318-s85-v12'].includes(identity??'');
  const suspensionSource = identity === 'congreso-15-20260127-s156-v1'
    ? 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion156/20260127/Votacion001/VOT_20260127153132.pdf'
    : identity === 'congreso-15-20260127-s156-v2'
      ? 'https://www.congreso.es/webpublica/opendata/votaciones/Leg15/Sesion156/20260127/Votacion002/VOT_20260127153135.pdf'
      : undefined;
  const urls = readableSourceUrls([
    ...(newMembers ? [groupGuideUrls.newMembers] : []),
    ...(euthanasia ? [groupGuideUrls.membershipChanges,groupGuideUrls.nominalEuthanasia] : []),
    ...(vacancy ? [groupGuideUrls.vacancy,groupGuideUrls.vacancyRuling,groupGuideUrls.legislatureEnd] : []),
    ...(documentedTransfer ? [groupGuideUrls.groupTransfer] : []),
    ...(suspensionSource ? [suspensionSource] : []),
  ]);
  return {newMembers,euthanasia,vacancy,documentedTransfer,suspensionSource,urls};
}

function VoteDistributionBar({ tallies, compact = false }: { tallies: VoteTallies; compact?: boolean }) {
  const distribution = voteDistribution(tallies);
  if (!distribution) return null;
  const segments = distribution.segments.filter(segment => segment.count > 0);
  return <svg className={compact ? 'vote-distribution-bar group-distribution-bar' : 'vote-distribution-bar'} viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    {segments.map(segment => <rect key={segment.key} data-direction={segment.key} x={segment.start} y="0" width={segment.width} height="8" />)}
    {!compact && segments.slice(1).map((segment, index) => segment.width >= 2.5 && segments[index]!.width >= 2.5
      ? <line key={segment.key} className="vote-segment-divider" x1={segment.start} x2={segment.start} y1="0" y2="8" vectorEffect="non-scaling-stroke" />
      : null)}
  </svg>;
}

export function VoteOutcome({ vote, showFormalLabel = true }: { vote: CongressVote; showFormalLabel?: boolean }) {
  const decision = voteDecision(vote);
  return <span className="vote-decision" data-formal-outcome={vote.outcome}>
    <span className="vote-outcome" data-outcome={decision.outcome}>{decision.label}</span>
    {showFormalLabel && decision.formalLabel && <span className="vote-formal-outcome">{decision.formalLabel}</span>}
  </span>;
}

export function CongressTally({ tallies, detailed = false, context }: Pick<CongressVote, 'tallies'> & { detailed?: boolean; context?: string }) {
  const distribution = voteDistribution(tallies);
  const incomplete = directions.some(([key]) => tallies[key] === null);
  return <div className="congress-tally-panel">
    {context && <p className="vote-tally-context"><strong>{detailed ? 'Qué se votó:' : 'Recuento:'}</strong> {context}</p>}
    <VoteDistributionBar tallies={tallies} />
    <dl className="congress-tally" aria-label="Recuento por sentido de voto">
      {directions.map(([key, label], index) => <div key={key} data-direction={key}>
        <dt>{label}</dt><dd data-missing={tallies[key] === null ? true : undefined}>{tallies[key] === null ? 'Sin dato' : formatNumber(tallies[key])}</dd>
        {detailed && distribution && <dd className="vote-percentage">{percentage.format(distribution.segments[index]!.percent)} %</dd>}
      </div>)}
    </dl>
    {detailed && <p className="vote-distribution-note">{incomplete ? 'Recuento incompleto: no se calcula un porcentaje ni se dibuja una barra proporcional.' :
      distribution ? formatNumber(distribution.total) + ' votos contabilizados. Los porcentajes se calculan sobre esos votos, no sobre los escaños.' :
      'No hay votos numéricos positivos con los que calcular porcentajes.'}</p>}
  </div>;
}

export function CongressGroups({ groups, seats, identity, otherSources = [] }: Pick<CongressVote, 'groups' | 'seats' | 'identity'> & { otherSources?: readonly string[] }) {
  // BOCG XIV D-250 documents a transfer effective 17 March 2021.
  // Formal composition and the official vote roll differ. Use formal seats only
  // for ordering these two groups; retain all official vote tallies unchanged.
  const { newMembers, euthanasia, vacancy, suspensionSource, documentedTransfer, urls } = congressGroupGuide({groups, identity});
  const sorted = groups.map((group) => {
    const key = congressGroupFilterKey(group.label);
    const documented = seats?.[key];
    const cast = directions.reduce((sum, [direction]) => sum + (group.tallies[direction] ?? 0), 0);
    const rollSeats = documented !== undefined && documented >= cast ? documented : undefined;
    const formalSeats = documentedTransfer && key === 'grupo:mixto' ? 10 :
      documentedTransfer && key === 'grupo:ciudadanos' ? 9 : rollSeats;
    return { ...group, seats: formalSeats, label: congressGroupDisplayLabel(group.label) };
  }).sort((a, b) => (b.seats ?? -1) - (a.seats ?? -1) || a.label.localeCompare(b.label, 'es'));
  const documentedOrder = sorted.some(group => group.seats !== undefined);
  const missingSeats = sorted.some(group => group.seats === undefined);
  const unknownGroup = sorted.some(group => group.label === 'Grupo sin identificar');
  const sources = readableSourceUrls(sorted.flatMap((group) => group.sources ?? [])).filter(url => !urls.includes(url) && !otherSources.includes(url));
  return <section className="congress-groups" aria-labelledby="vote-groups-heading">
    <h2 id="vote-groups-heading">Votos por grupo parlamentario</h2>
    {sorted.length ? <><p className="vote-group-guide">{documentedOrder
      ? 'Orden de mayor a menor por escaños en la fecha de la votación, incluidos quienes no votaron. Los empates se ordenan alfabéticamente.'
      : 'Composición de esta fecha no documentada: se muestra el orden alfabético, no un ranking por votos.'}
      {documentedOrder && missingSeats && ' Las filas sin representación documentada aparecen al final.'}</p>
      {unknownGroup && <p className="vote-group-guide">{newMembers ? <>Los dos votos a favor sin grupo corresponden a Rosa María Medel Pérez y María del Carmen Pita Cárdenes. Tomaron posesión el 4 de febrero de 2020 y su alta en el Grupo Confederal de Unidas Podemos consta el 5 de febrero. Se conservan fuera del recuento por grupos de ese día. <a href={groupGuideUrls.newMembers}>Consultar altas oficiales (BOCG)</a>.</> : 'Los votos de «Grupo sin identificar» están incluidos en el resultado total, pero su adscripción no consta en el registro utilizado. No se atribuyen a ningún grupo ni partido sin evidencia adicional.'}</p>}
      {euthanasia && <p className="vote-group-guide">El resultado oficial registra 345 votos emitidos y 5 en «no votan». El listado nominal contiene 347 registros: 345 votos emitidos y 2 personas identificadas que no votaron. El BOCG de 25 de febrero de 2020 documenta tres bajas del Grupo Socialista el día 11 y tres altas el día 18; los listados de los días 4, 11 y 18 confirman esos cambios. Las tres plazas no cubiertas explican la diferencia con los 350 escaños; no se atribuyen votos a esas plazas. <a href={groupGuideUrls.membershipChanges}>Consultar altas y bajas oficiales (BOCG)</a>. <a href={groupGuideUrls.nominalEuthanasia}>Consultar acta nominal oficial</a>.</p>}
      {vacancy && <p className="vote-group-guide">El acta nominal contiene 349 registros. Durante esta etapa de la XIV Legislatura quedó sin cubrir el escaño de Alberto Rodríguez tras su baja de 22 de octubre de 2021. No equivale a una abstención ni a una ausencia de un diputado en esta votación. En 2024 el Tribunal Constitucional anuló el acuerdo de sustitución. <a href={groupGuideUrls.vacancy}>Consultar baja oficial</a> · <a href={groupGuideUrls.vacancyRuling}>Sentencia 18/2024</a>. La composición al cierre de la legislatura consta en el <a href={groupGuideUrls.legislatureEnd}>informe oficial de 2023</a>.</p>}
      {documentedTransfer && <p className="vote-group-guide">El BOCG núm. 250 documenta la baja de Pablo Cambronero en Ciudadanos y su alta en el Grupo Mixto el 17 de marzo de 2021. Las actas de las tres votaciones del día 18 lo mantienen en Ciudadanos, con voto telemático a favor: registran 10 miembros en Ciudadanos y 9 en el Mixto. Se ordenan ambos grupos según la adscripción formal documentada (Mixto 10, Ciudadanos 9), pero se mantienen los votos exactamente como figuran en las actas, sin reasignarlos. <a href={groupGuideUrls.groupTransfer}>Consultar cambio oficial de grupo (BOCG)</a>.</p>}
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

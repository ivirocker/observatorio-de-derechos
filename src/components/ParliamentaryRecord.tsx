import type { IndependentVote, ParliamentaryInitiative, ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { classifyInitiative } from '../../shared/analysis/initiative-assessment.ts';
import { categoryLabel, chamberLabel, collectiveLabel, effectLabel, groupLabel, initiativeDate, initiativeStatus,
  legalLabel, proposalLabel, verificationLabel, voteStageLabel } from '../data/parliamentary';
import { voteOutcomes } from '../data/views';
import { formatDate, formatNumber, shortDate } from '../design-system/format';
import { initiativePath, votePath } from '../navigation/routes';
import { EvidenceLinks, impactTone } from './ImpactAssessment';
import { comparisonDelta, comparisonNumber } from '../data/parliamentary-comparison';
import { ReadingComparison } from './BeforeAfter';
import { VoteTally } from './VoteBreakdown';

type Sources = ParliamentaryInventory['evidence'];
type Statement = ParliamentaryInitiative['before'];
type Tallies = IndependentVote['tallies'];

export function RecordSources(props: { sources: Sources; ids: readonly string[] }) {
  return props.ids.length ? <div className="source-links record-source-links"><EvidenceLinks {...props} /></div> : null;
}

export function RecordStatement({ value, sources }: { value: Statement; sources: Sources }) {
  return value ? <><p>{value.text}</p><RecordSources sources={sources} ids={value.evidenceIds} /></> : <p>Pendiente de documentar.</p>;
}

export function InitiativeComparison({ row, sources, detailed = false }: { row: ParliamentaryInitiative; sources: Sources; detailed?: boolean }) {
  const differences = row.effects.flatMap(({ comparison, collectiveIds }, index) => {
    if (!comparison) return [];
    const proposal = comparisonDelta(comparison.before, comparison.proposed);
    const resulting = comparisonDelta(comparison.before, comparison.resulting);
    if (!proposal && !resulting) return [];
    return [<section className="document-section" key={index}>
      <h3>Diferencia respecto a la situación anterior</h3>
      <p>{collectiveIds.map(collectiveLabel).join(', ')}</p>
      <dl className="record-metadata">
        {proposal && <div><dt>Si se aplicara la propuesta</dt><dd>{comparisonNumber(proposal)}</dd></div>}
        {resulting && <div><dt>Con el resultado documentado</dt><dd>{comparisonNumber(resulting)}</dd></div>}
      </dl>
      <RecordSources sources={sources} ids={comparison.evidenceIds} />
    </section>];
  });
  if (detailed) {
    const statement = (value: Statement) => value && ({ text: value.text, references: value.evidenceIds });
    return <>
      <ReadingComparison before={statement(row.before)} proposed={statement(row.proposed)} resulting={statement(row.resulting)} sources={sources}
        resultTone={impactTone(classifyInitiative(row).materialEffect)} />
      {differences.length > 0 && <details className="right-disclosure right-comparison-notes">
        <summary>Ver diferencias cuantificadas</summary>{differences}
      </details>}
    </>;
  }
  return <section className="document-section">
    <h2>Antes, propuesta y resultado</h2>
    <div className="initiative-states">
      {([
        ['Antes de la propuesta', row.before],
        ['Cambio propuesto', row.proposed],
        ['Situación resultante', row.resulting],
      ] as const).map(([label, value]) => <section key={label}>
        <h3>{label}</h3>
        <RecordStatement value={value} sources={sources} />
      </section>)}
    </div>
    {differences}
  </section>;
}

export function InitiativeCard({ row }: { row: ParliamentaryInitiative }) {
  const day = initiativeDate(row);
  return <article className="change-card">
    <div className="card-meta">
      <span className="category">{row.categories.map(({ categoryId }) => categoryLabel(categoryId)).join(' · ')}</span>
      {day && <time dateTime={day}>Último hito · {shortDate(day)}</time>}
    </div>
    <h3><a href={initiativePath(row.id)}>{row.title}</a></h3>
    {row.summary && <p>{row.summary.text}</p>}
    <p className="initiative-collectives">{row.collectiveIds.map(collectiveLabel).join(', ')}</p>
    <div className="card-facts">
      <span className="status-chip">{initiativeStatus(row)}</span>
      <span>{effectLabel[classifyInitiative(row).materialEffect]}</span>
      <span>{verificationLabel[row.verification.status]}</span>
    </div>
  </article>;
}

const tallyColumns = [
  ['for', 'A favor'], ['against', 'En contra'], ['abstentions', 'Abstenciones'],
  ['cast', 'Emitidos'], ['notCast', 'No votaron'], ['other', 'Otros'],
] as const;
const display = (number: number | null) => number === null ? 'Sin dato' : formatNumber(number);

function BreakdownTable({ rows, label, sources }: {
  rows: IndependentVote['groups'] | IndependentVote['parties']; label: string; sources: Sources;
}) {
  if (!rows.length) return <p>Desglose pendiente de acreditar.</p>;
  return <>
    <p className="record-scroll-hint">Desplaza la tabla para consultar todas las columnas.</p>
    <div className="table-scroll" tabIndex={0} role="region" aria-label={label}>
    <table className="data-table record-breakdown">
      <caption>{label}</caption>
      <thead><tr><th scope="col">Representación</th>{tallyColumns.map(([key, title]) =>
        <th key={key} scope="col">{title}</th>)}<th scope="col">Fuente</th></tr></thead>
      <tbody>{rows.map((entry) => <tr key={entry.id}>
        <th scope="row">{groupLabel(entry.id)}</th>
        {tallyColumns.map(([key]) => <td key={key}>{display(entry.tallies[key])}</td>)}
        <td><EvidenceLinks sources={sources} ids={'affiliationEvidenceIds' in entry ?
          [...new Set([...entry.evidenceIds, ...entry.affiliationEvidenceIds])] : entry.evidenceIds} /></td>
      </tr>)}</tbody>
    </table>
    </div>
  </>;
}

function VoteTotals({ tallies }: { tallies: Tallies }) {
  const denominator = tallies.cast;
  return <dl className="record-vote-counts">
    {tallyColumns.map(([key, label]) => {
      const value = tallies[key];
      const ratio = denominator && value !== null && ['for', 'against', 'abstentions'].includes(key) ? value / denominator : null;
      return <div key={key}>
        <dt>{label}</dt><dd>{display(value)}</dd>
        {ratio !== null && <meter aria-hidden="true" className="record-vote-bar" min={0} max={1} value={ratio} />}
      </div>;
    })}
  </dl>;
}

export function IndependentVoteRecord({ vote, sources, standalone = false, detailed = false }: {
  vote: IndependentVote; sources: Sources; standalone?: boolean; detailed?: boolean;
}) {
  const official = sources.find(({ id }) => id === vote.officialEvidenceId);
  const VoteHeading = detailed ? 'h3' : 'h2';
  return <section className={detailed ? 'right-vote parliamentary-vote' : 'document-section parliamentary-vote'}>
    <div className="section-heading">
      <VoteHeading>{standalone ? 'Resultado de la votación' : voteStageLabel[vote.stage]}</VoteHeading>
      {!standalone && <a className="text-link" href={votePath(vote.id)}>Ficha de la votación</a>}
    </div>
    <p>{vote.subject}</p>
    <p><strong>{voteOutcomes[vote.outcome]}</strong> · {chamberLabel[vote.chamber]} · <time dateTime={vote.heldOn}>{formatDate(vote.heldOn)}</time></p>
    {detailed ? <VoteTally tallies={vote.tallies} /> : <VoteTotals tallies={vote.tallies} />}
    {(vote.forMeaning || vote.againstMeaning) && <dl className="record-vote-meaning">
      {vote.forMeaning && <div><dt>Qué significaba votar a favor</dt><dd><RecordStatement value={vote.forMeaning} sources={sources} /></dd></div>}
      {vote.againstMeaning && <div><dt>Qué significaba votar en contra</dt><dd><RecordStatement value={vote.againstMeaning} sources={sources} /></dd></div>}
    </dl>}
    <details className="record-disclosure">
      <summary>Votos por grupo parlamentario</summary>
      <BreakdownTable rows={vote.groups} label="Recuento por grupo parlamentario" sources={sources} />
    </details>
    <details className="record-disclosure">
      <summary>Votos por partido</summary>
      <BreakdownTable rows={vote.parties} label="Recuento por partido acreditado" sources={sources} />
    </details>
    <details className="record-disclosure">
      <summary>Voto individual</summary>
      {vote.individual?.length ? <ul className="evidence-list">{vote.individual.map((entry) => <li key={entry.representativeId}>
        <strong>{entry.name}</strong>
        <span>{tallyColumns.find(([key]) => key === entry.direction)?.[1]}</span>
        {entry.groupId && <span>{groupLabel(entry.groupId)}</span>}
        {entry.partyId && <span>{entry.partyId}</span>}
        <RecordSources sources={sources} ids={[...new Set([...entry.evidenceIds, ...entry.affiliationEvidenceIds])]} />
      </li>)}</ul> : <p>{vote.individualAvailability === 'pending-review' ?
        'La reutilización de datos nominales está pendiente de revisión.' : detailed && vote.individualAvailability === 'restricted' ?
          'El corte registra restricciones para reutilizar los votos individuales.' : 'Consulta la fuente oficial para comprobar la disponibilidad de datos nominales.'}</p>}
      {official && <a href={official.url}>Consultar documento oficial</a>}
    </details>
  </section>;
}

export function InitiativeBadges({ row }: { row: ParliamentaryInitiative }) {
  const { materialEffect, proposalResult } = classifyInitiative(row);
  return <ul className="record-status" aria-label="Resultado y situación jurídica">
    <li className="status-chip">{initiativeStatus(row)}</li>
    <li>{legalLabel[row.legalStatus]}</li>
    <li>{effectLabel[materialEffect]}</li>
    <li>{proposalLabel[proposalResult]}</li>
  </ul>;
}

import { DetailIcon } from './VoteDetailVisual';
import type { CitizenVoteSummary, RelatedVote } from '../data/citizen-vote-summary';
import { shortDate } from '../design-system/format';
import { votePath, withParams } from '../navigation/routes';

// Highlight only quantities with explicit units. Preserve the full documented sentence verbatim.
const quantityPattern = /(\b\d+(?:[.,]\d+)*\s*(?:%|€|euros?\b|horas?\b|d[ií]as?\b|semanas?\b|meses?\b|a[nñ]os?\b|puntos porcentuales\b))/gi;
function HighlightedText({ value }: { value: string }) {
  return <>{value.split(quantityPattern).map((part, index) => index % 2
    ? <strong className="citizen-quantity" key={index}>{part}</strong> : part)}</>;
}

export function CitizenVoteOverview({ summary, legalStatus, effect, effectIncludesConsequence, affectedSourceTitle }: { summary: CitizenVoteSummary; legalStatus: string; effect: string; effectIncludesConsequence?: boolean; affectedSourceTitle?: string }) {
  return <section className="citizen-summary vote-brief" aria-labelledby="vote-explanation-heading">
    <h2 id="vote-explanation-heading">Qué pasó y qué cambia</h2>
    <p className="citizen-summary-act"><HighlightedText value={summary.outcome} /></p>
    <p className="vote-effect-preview" data-vote-effect><strong>Efecto documentado:</strong> <HighlightedText value={effect}/></p>
    {summary.act !== summary.proposal && summary.act !== summary.outcome && <p><HighlightedText value={summary.act} /></p>}
    {summary.proposal && summary.proposal !== summary.outcome && <p><HighlightedText value={summary.proposal} /></p>}
    {!effectIncludesConsequence && effect !== summary.consequence && <p><HighlightedText value={summary.consequence} /></p>}
    <p className="vote-brief-status"><strong>Situación jurídica:</strong> {legalStatus}</p>
    {summary.scope && <p className="vote-source-note vote-scope">{summary.scope}</p>}
    <dl className="citizen-summary-facts">
      <div>
        <dt><DetailIcon name="people"/>¿A quién afecta?</dt>
        <dd>{summary.affected}
          {summary.context && <p className="vote-source-note">{summary.context}</p>}
          {summary.affectedSource && <p className="vote-source-note"><a href={summary.affectedSource} title={affectedSourceTitle}>Fuente sobre los colectivos</a></p>}
        </dd>
      </div>
    </dl>
  </section>;
}

export function VoteExplanationDetails({ summary }: { summary: CitizenVoteSummary }) {
  return <>
    {summary.comparison && <div className="citizen-comparison">
      <h3>{summary.comparison.result ? 'Antes, propuesta y resultado' : 'Antes y propuesta'}</h3>
      <div className="citizen-compare-values">
        <div><span>Situación anterior</span><strong>{summary.comparison.before}</strong></div>
        <div><span>Propuesta</span><strong>{summary.comparison.proposed}</strong></div>
      </div>
      {summary.comparison.result && <p><strong>Resultado:</strong> {summary.comparison.result}</p>}
      <p>{summary.comparison.basis}. La propuesta no equivale al resultado.</p>
    </div>}
  </>;
}

export function RelatedCitizenVotes({ rows, back }: { rows: readonly RelatedVote[]; back: string }) {
  if (!rows.length) return null;
  return <section className="vote-related-context" aria-labelledby="citizen-related-heading">
    <h2 id="citizen-related-heading">Votaciones relacionadas</h2>
    <ul>{rows.map(row=><li key={row.id}>
      <p>{row.reason}</p>
      <a href={withParams(votePath(row.id), { volver: back })}>
        <span>{row.label}</span><time dateTime={row.date}>{shortDate(row.date)}</time>
      </a>
    </li>)}</ul>
  </section>;
}

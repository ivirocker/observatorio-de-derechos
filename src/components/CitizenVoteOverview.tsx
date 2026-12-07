import { DetailIcon } from './VoteDetailVisual';
import type { CitizenVoteSummary, RelatedVote } from '../data/citizen-vote-summary';
import { formatDate } from '../design-system/format';
import { votePath, withParams } from '../navigation/routes';

// Highlight only quantities with explicit units. Preserve the full documented sentence verbatim.
const quantityPattern = /(\b\d+(?:[.,]\d+)*\s*(?:%|€|euros?\b|horas?\b|d[ií]as?\b|semanas?\b|meses?\b|a[nñ]os?\b|puntos porcentuales\b))/gi;
function HighlightedText({ value }: { value: string }) {
  return <>{value.split(quantityPattern).map((part, index) => index % 2
    ? <strong className="citizen-quantity" key={index}>{part}</strong> : part)}</>;
}

export function CitizenVoteOverview({ summary, legalStatus, effect, effectIncludesConsequence, detailWarning }: { summary: CitizenVoteSummary; legalStatus: string; effect: string; effectIncludesConsequence?: boolean; detailWarning?: string }) {
  return <section className="citizen-summary vote-brief" aria-labelledby="vote-explanation-heading">
    <h2 id="vote-explanation-heading">Qué pasó y qué cambia</h2>
    <p className="citizen-summary-act"><HighlightedText value={summary.outcome} /></p>
    <p className="vote-effect-preview" data-vote-effect><strong>Efecto documentado:</strong> <HighlightedText value={effect}/></p>
    {summary.act !== summary.proposal && summary.act !== summary.outcome && <p><HighlightedText value={summary.act} /></p>}
    {summary.proposal && summary.proposal !== summary.outcome && <p><HighlightedText value={summary.proposal} /></p>}
    {!effectIncludesConsequence && effect !== summary.consequence && <p><HighlightedText value={summary.consequence} /></p>}
    <p className="vote-brief-status"><strong>Situación jurídica:</strong> {legalStatus}</p>
    {summary.scope && <p className="vote-source-note vote-scope">{summary.scope}</p>}
    {summary.verification.level !== 'documented' &&
      <p className="vote-review">{detailWarning ?? summary.verification.detail}</p>}
    <dl className="citizen-summary-facts">
      <div>
        <dt><DetailIcon name="people"/>¿A quién afecta?</dt>
        <dd>{summary.affected}
          {summary.context && <p className="vote-source-note">{summary.context}</p>}
          {summary.affectedSource && <p className="vote-source-note"><a href={summary.affectedSource}>Fuente sobre los colectivos</a></p>}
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
      {summary.comparison.sources?.length ? <ul>{summary.comparison.sources.map((url, index) => <li key={url}><a href={url}>Documento oficial {index + 1}</a></li>)}</ul> : null}
    </div>}
  </>;
}

type TimelineCurrent = Pick<RelatedVote, 'id' | 'title' | 'date' | 'stage' | 'outcome' | 'decisionLabel'>;
const outcomeLabels = { approved: 'Acto aprobado', rejected: 'Acto rechazado', unknown: 'Resultado formal pendiente', other: 'Otro resultado' } as const;
export function RelatedCitizenVotes({ rows, current, back }: { rows: readonly RelatedVote[]; current: TimelineCurrent; back: string }) {
  if (!rows.length) return null;
  const timeline = [...rows, { ...current, reason: 'Votación que estás consultando' }].sort((a,b) => a.date.localeCompare(b.date) || (a.id === current.id ? 0 : a.id.localeCompare(b.id)));
  return <section className="citizen-related citizen-timeline" aria-labelledby="citizen-related-heading">
    <h3 id="citizen-related-heading">Cronología de votaciones documentadas</h3>
    <p className="vote-source-note">Solo actos vinculados acreditados en el catálogo; no es una cronología legislativa exhaustiva.</p>
    <ol>{timeline.map(row => <li key={row.id} data-current={row.id === current.id || undefined}>
      <time dateTime={row.date}>{formatDate(row.date)}</time>
      {row.id === current.id ? <p className="citizen-timeline-current" aria-current="step">{row.title}</p> : <a href={withParams(votePath(row.id), { volver: back })}>{row.title}</a>}
      <p>{row.stage} · {row.decisionLabel ?? outcomeLabels[row.outcome]} · {row.reason}</p>
    </li>)}</ol>
  </section>;
}

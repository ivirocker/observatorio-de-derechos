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

export function CitizenVoteOverview({ summary }: { summary: CitizenVoteSummary }) {
  return <div className="citizen-summary" aria-label="Resumen ciudadano">
    <p className="citizen-summary-kicker">En pocas palabras</p>
    <div className="citizen-verification" data-level={summary.verification.level}><strong>{summary.verification.label}</strong><p>{summary.verification.detail}</p></div>
    <p className="citizen-summary-act"><HighlightedText value={summary.act} /></p>
    {summary.scope && <p className="citizen-scope">{summary.scope}</p>}
    <dl className="citizen-summary-facts">
      <div><dt><DetailIcon name="doc"/>¿Qué se proponía?</dt><dd><HighlightedText value={summary.proposal} /></dd></div>
      {summary.comparison && <div className="citizen-comparison">
        <dt>Antes y propuesta</dt>
        <dd>
          <div className="citizen-compare-values">
            <div><span>Antes del proyecto</span><strong>{summary.comparison.before}</strong></div>
            <div><span>Propuesta</span><strong>{summary.comparison.proposed}</strong></div>
          </div>
          <p>{summary.comparison.basis}. La propuesta no equivale al resultado.</p>
        </dd>
      </div>}
      <div><dt><DetailIcon name="people"/>¿A quién afectaba?</dt><dd>{summary.affected}{summary.context && <p className="vote-source-note">{summary.context}</p>}{summary.affectedSource && <p className="vote-source-note"><a href={summary.affectedSource}>Fuente sobre los colectivos</a></p>}</dd></div>
      <div><dt><DetailIcon name="ballot"/>¿Qué ocurrió?</dt><dd>{summary.outcome}</dd></div>
      <div><dt><DetailIcon name="scale"/>¿Qué supuso en la práctica?</dt><dd><HighlightedText value={summary.consequence} /></dd></div>
    </dl>
    <p className="vote-source-note citizen-summary-source">Consulta la documentación oficial y el contexto legislativo disponibles más abajo.</p>
  </div>;
}

type TimelineCurrent = Pick<RelatedVote, 'id' | 'title' | 'date' | 'stage' | 'outcome' | 'decisionLabel'>;
const outcomeLabels = { approved: 'Acto aprobado', rejected: 'Acto rechazado', unknown: 'Resultado formal pendiente', other: 'Otro resultado' } as const;
export function RelatedCitizenVotes({ rows, current, back }: { rows: readonly RelatedVote[]; current: TimelineCurrent; back: string }) {
  const timeline = [...rows, { ...current, reason: 'Votación que estás consultando' }].sort((a,b) => a.date.localeCompare(b.date) || (a.id === current.id ? 0 : a.id.localeCompare(b.id)));
  return <section className="citizen-related citizen-timeline" aria-labelledby="citizen-related-heading">
    <h3 id="citizen-related-heading">Cronología de votaciones documentadas</h3>
    <p className="vote-source-note">Solo actos vinculados acreditados en el catálogo; no es una cronología legislativa exhaustiva.</p>
    <ol>{timeline.map(row => <li key={row.id} data-current={row.id === current.id || undefined}>
      <time dateTime={row.date}>{formatDate(row.date)}</time>
      {row.id === current.id ? <p className="citizen-timeline-current" aria-current="step">{row.title}</p> : <a href={withParams(votePath(row.id), { volver: back })}>{row.title}</a>}
      <p>{row.stage} · {row.decisionLabel ?? outcomeLabels[row.outcome]} · {row.reason}</p>
    </li>)}</ol>
    {rows.length === 0 && <p className="vote-source-note">No constan otras votaciones relacionadas en este corte.</p>}
  </section>;
}

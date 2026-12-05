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
    <p className="citizen-summary-act"><HighlightedText value={summary.act} /></p>
    {summary.scope && <p className="citizen-scope">{summary.scope}</p>}
    <dl className="citizen-summary-facts">
      <div><dt>¿Qué se proponía?</dt><dd><HighlightedText value={summary.proposal} /></dd></div>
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
      <div><dt>¿A quién afectaba?</dt><dd>{summary.affected}{summary.context && <p className="vote-source-note">{summary.context}</p>}</dd></div>
      <div><dt>¿Qué ocurrió?</dt><dd>{summary.outcome}</dd></div>
      <div><dt>¿Qué supuso en la práctica?</dt><dd><HighlightedText value={summary.consequence} /></dd></div>
    </dl>
    <p className="vote-source-note citizen-summary-source">Consulta la documentación oficial y el contexto legislativo disponibles más abajo.</p>
  </div>;
}

export function RelatedCitizenVotes({ rows, back }: { rows: readonly RelatedVote[]; back: string }) {
  if (!rows.length) return null;
  return <section className="citizen-related" aria-labelledby="citizen-related-heading">
    <h3 id="citizen-related-heading">Votaciones relacionadas</h3>
    <ul>{rows.map(row => <li key={row.id}>
      <a href={withParams(votePath(row.id), { volver: back })}>{row.title}</a>
      <p><time dateTime={row.date}>{formatDate(row.date)}</time> · {row.reason}</p>
    </li>)}</ul>
  </section>;
}

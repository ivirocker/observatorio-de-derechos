import type { CitizenVoteSummary } from '../data/citizen-vote-summary';

export function CitizenVoteOverview({ summary }: { summary: CitizenVoteSummary }) {
  return <div className="citizen-summary" aria-label="Resumen ciudadano">
    <p className="citizen-summary-kicker">En pocas palabras</p>
    <p className="citizen-summary-act">{summary.act}</p>
    <dl className="citizen-summary-facts">
      <div><dt>¿Qué se proponía?</dt><dd>{summary.proposal}</dd></div>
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
      <div><dt>¿Qué supuso en la práctica?</dt><dd>{summary.consequence}</dd></div>
    </dl>
    <p className="vote-source-note citizen-summary-source">Consulta la documentación oficial y el contexto legislativo disponibles más abajo.</p>
  </div>;
}

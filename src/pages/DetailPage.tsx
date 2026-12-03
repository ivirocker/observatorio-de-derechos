import { impactLabel } from '../design-system/impact-label';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { paths, withParams } from '../navigation/routes';
import { EvidenceLinks, ImpactAssessment, interpretationLabels } from '../components/ImpactAssessment';
import { EvidenceLink } from '../components/EvidenceLink';
import { BeforeAfter } from '../components/BeforeAfter';
import { VoteBreakdown } from '../components/VoteBreakdown';
import { legalMilestones, voteOutcomes, voteStages } from '../data/views';

export function DetailPage({ change, evidence }: { change: Change; evidence: readonly Evidence[] }) {
  const sources = evidence.filter(({ id }) => change.references.includes(id));
  const dates = legalMilestones(change);

  return (
    <article className="shell content-section page">
      <a className="breadcrumb" href={paths.catalog}>Explorador de derechos</a>
      <header className="detail-header">
        <p className="category">{change.category}</p>
        <h1>{change.title}</h1>
        <p className="lead">{change.summary}</p>
        <div className="actions">
          <a className="button" href={withParams(paths.compare, { id: change.id })}>Abrir comparador</a>
          <a className="text-link" href={withParams(paths.timeline, { id: change.id })}>Ver cronología de la ficha</a>
          <a className="text-link" href={withParams(paths.assistant, { id: change.id })}>¿Cómo me afecta esta ley?</a>
          <a className="text-link" href={withParams(paths.feedback, { id: change.id })}>Avisar de un error en la ficha</a>
        </div>
      </header>
      <dl className="key-dates">
        {dates.map(({ kind, label, date, references }) => (
          <div key={kind}><dt>{label}</dt><dd><time dateTime={date}>{formatDate(date)}</time></dd>
            {references.length > 0 && <dd className="source-links"><EvidenceLinks sources={sources} ids={references} /></dd>}
          </div>
        ))}
      </dl>
      <div className="detail-layout">
        <div className="detail-body">
          <BeforeAfter change={change} sources={sources} />
          <ImpactAssessment change={change} sources={sources} />
          {change.approvalReferences && (
            <section aria-labelledby="actions-heading">
              <h2 id="actions-heading">Actuaciones documentadas</h2>
              <ul className="evidence-list">
                <li>
                  <strong>Aprobación de la disposición</strong>
                  <p>{change.responsibleInstitution} · <time dateTime={change.approvedOn}>{formatDate(change.approvedOn)}</time></p>
                  <EvidenceLinks sources={sources} ids={change.approvalReferences} />
                </li>
                {change.documentedActions?.map((action) => (
                  <li key={action.id}>
                    <strong>{action.role === 'initiative' ? 'Iniciativa legislativa' : 'Ejecución'}</strong>
                    <p>{action.actor} · <time dateTime={action.eventOn}>{formatDate(action.eventOn)}</time></p>
                    <p>{action.text}</p>
                    <EvidenceLinks sources={sources} ids={action.references} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section aria-labelledby="votes-heading">
            <h2 id="votes-heading">Votaciones parlamentarias</h2>
            {change.votes.length === 0 && <p>Sin votación documentada en este corte.</p>}
            {change.lawRank === 'Real Decreto-ley' && !change.votes.some(({ stage }) => stage === 'ratification') &&
              <p>Convalidación sin acreditar en este corte.</p>}
            <div className="votes">
              {change.votes.map((vote) => {
                const source = sources.find(({ id }) => id === vote.reference);
                return (
                  <article className="vote" key={vote.reference + (vote.subject ?? '')}>
                    <h3>{vote.chamber}</h3>
                    {vote.stage && <p>{voteStages[vote.stage]}</p>}
                    {vote.subject && <p>{vote.subject}</p>}
                    {vote.outcome && <p>{voteOutcomes[vote.outcome]}</p>}
                    <time dateTime={vote.date}>{formatDate(vote.date)}</time>
                    <dl>
                      <div><dt>A favor</dt><dd>{vote.for}</dd></div>
                      <div><dt>En contra</dt><dd>{vote.against}</dd></div>
                      <div><dt>Abstenciones</dt><dd>{vote.abstentions ?? 'Sin desglose'}</dd></div>
                      <div><dt>Emitidos</dt><dd>{vote.total}</dd></div>
                    </dl>
                    {source && <a href={source.url}>Consultar el acta de {vote.chamber}</a>}
                    <VoteBreakdown vote={vote} evidence={sources} />
                  </article>
                );
              })}
            </div>
          </section>
          <section aria-labelledby="evidence-heading">
            <h2 id="evidence-heading">Fuentes oficiales</h2>
            <ul className="evidence-list">
              {sources.map((source) => (
                <li key={source.id}><EvidenceLink source={source} /><span>{source.locator}</span></li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="evidence-aside" aria-label="Estado y contexto de la ficha">
          <h2>Estado de la ficha</h2>
          <dl>
            <div><dt>Referencia</dt><dd>{change.legalReference}</dd></div>
            <div><dt>Vigencia de la norma</dt><dd>{change.validity}</dd></div>
            <div><dt>Verificación documental</dt><dd>Hechos verificados documentalmente</dd></div>
            {change.assessment && <div><dt>Incertidumbre interpretativa</dt><dd>{interpretationLabels[change.assessment.interpretation]}</dd></div>}
            <div><dt>Última revisión</dt><dd><time dateTime={change.reviewedOn}>{formatDate(change.reviewedOn)}</time></dd></div>
            <div><dt>Colectivo</dt><dd>{change.collectives.join(', ')}</dd></div>
            <div><dt>Órgano de aprobación registrado</dt><dd>{change.responsibleInstitution}</dd></div>
            <div><dt>Alcance de la norma</dt><dd>{change.jurisdiction}</dd></div>
            <div><dt>Artículos afectados</dt><dd>{change.affectedArticles.join(', ')}</dd></div>
            <div><dt>Impacto jurídico</dt><dd>{impactLabel(change)}</dd></div>
          </dl>
          {change.assessment && <p>{change.assessment.justification}</p>}
          <p>{change.impactNote}</p>
        </aside>
      </div>
    </article>
  );
}

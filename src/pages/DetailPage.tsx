import { impactLabel } from '../design-system/impact-label';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';
import { EvidenceLinks, ImpactAssessment } from '../components/ImpactAssessment';

const voteStages = { final: 'Votación final', partial: 'Votación parcial o de dictamen', procedural: 'Votación de trámite',
  ratification: 'Convalidación del real decreto-ley' };
const outcomes = { approved: 'Aprobada', rejected: 'Rechazada', other: 'Otro resultado', unknown: 'Resultado pendiente de documentar' };

export function DetailPage({ change, evidence }: { change: Change; evidence: readonly Evidence[] }) {
  const sources = evidence.filter(({ id }) => change.references.includes(id));
  const dates = [
    { label: 'Aprobación definitiva', value: change.approvedOn },
    { label: 'Publicación', value: change.publishedOn },
    { label: 'Entrada en vigor', value: change.effectiveOn },
    ...(change.repealedOn ? [{ label: 'Derogación', value: change.repealedOn }] : []),
  ];

  return (
    <article className="shell content-section page">
      <a className="breadcrumb" href={paths.catalog}>Catálogo normativo</a>
      <header className="detail-header">
        <p className="category">{change.category}</p>
        <h1>{change.title}</h1>
        <p className="lead">{change.summary}</p>
      </header>
      <dl className="key-dates">
        {dates.map(({ label, value }) => (
          <div key={label}><dt>{label}</dt><dd><time dateTime={value}>{formatDate(value)}</time></dd></div>
        ))}
      </dl>
      <div className="detail-layout">
        <div className="detail-body">
          <section aria-labelledby="comparison-heading">
            <h2 id="comparison-heading">Antes y después</h2>
            <div className="comparison">
              {([{ label: 'Antes', statement: change.before }, { label: 'Después', statement: change.after }]).map(({ label, statement }) => (
                <div className="comparison-panel" key={label}>
                  <h3>{label}</h3>
                  <p>{statement.text}</p>
                  {sources.filter(({ id }) => statement.references.includes(id)).map((source) => (
                    <a key={source.id} href={source.url}>{source.title}</a>
                  ))}
                </div>
              ))}
            </div>
          </section>
          <ImpactAssessment change={change} sources={sources} />
          {change.approvalReferences && (
            <section aria-labelledby="actions-heading">
              <h2 id="actions-heading">Actuaciones documentadas</h2>
              <ul className="evidence-list">
                <li>
                  <strong>Aprobación</strong>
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
            <div className="votes">
              {change.votes.map((vote) => {
                const source = sources.find(({ id }) => id === vote.reference);
                return (
                  <article className="vote" key={vote.reference + (vote.subject ?? '')}>
                    <h3>{vote.chamber}</h3>
                    {vote.stage && <p>{voteStages[vote.stage]}</p>}
                    {vote.subject && <p>{vote.subject}</p>}
                    {vote.outcome && <p>{outcomes[vote.outcome]}</p>}
                    <time dateTime={vote.date}>{formatDate(vote.date)}</time>
                    <dl>
                      <div><dt>A favor</dt><dd>{vote.for}</dd></div>
                      <div><dt>En contra</dt><dd>{vote.against}</dd></div>
                      <div><dt>Abstenciones</dt><dd>{vote.abstentions ?? 'Sin desglose'}</dd></div>
                      <div><dt>Emitidos</dt><dd>{vote.total}</dd></div>
                    </dl>
                    {source && <a href={source.url}>Consultar el acta de {vote.chamber}</a>}
                  </article>
                );
              })}
            </div>
          </section>
          <section aria-labelledby="evidence-heading">
            <h2 id="evidence-heading">Fuentes oficiales</h2>
            <ul className="evidence-list">
              {sources.map((source) => (
                <li key={source.id}><a href={source.url}>{source.title}</a><span>{source.locator}</span></li>
              ))}
            </ul>
          </section>
        </div>
        <aside className="evidence-aside" aria-label="Estado y contexto de la ficha">
          <h2>Estado de la ficha</h2>
          <dl>
            <div><dt>Referencia</dt><dd>{change.legalReference}</dd></div>
            <div><dt>Vigencia</dt><dd>{change.validity}</dd></div>
            <div><dt>Verificación</dt><dd>Hechos verificados documentalmente</dd></div>
            <div><dt>Última revisión</dt><dd><time dateTime={change.reviewedOn}>{formatDate(change.reviewedOn)}</time></dd></div>
            <div><dt>Colectivo</dt><dd>{change.collectives.join(', ')}</dd></div>
            <div><dt>Organismo</dt><dd>{change.responsibleInstitution}</dd></div>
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

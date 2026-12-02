import { impactLabel } from '../design-system/impact-label';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { formatDate } from '../design-system/format';
import { paths } from '../navigation/routes';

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
          {change.scopedImpacts && change.scopedImpacts.length > 0 && (
            <section aria-labelledby="impact-heading">
              <h2 id="impact-heading">Impacto por colectivo</h2>
              <ul className="evidence-list">
                {change.scopedImpacts.map((impact) => (
                  <li key={impact.id}>
                    <strong>{impact.collectives.join(', ')}</strong>
                    <span>{impact.status === 'Verificado' ? impact.direction : impact.status}</span>
                    <p>{impact.explanation}</p>
                    {sources.filter(({ id }) => impact.references.includes(id)).map((source) => (
                      <a key={source.id} href={source.url}>{source.title}</a>
                    ))}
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
                  <article className="vote" key={vote.reference}>
                    <h3>{vote.chamber}</h3>
                    {vote.stage === 'ratification' && <p>Convalidación del real decreto-ley</p>}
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
          <p>{change.impactNote}</p>
        </aside>
      </div>
    </article>
  );
}

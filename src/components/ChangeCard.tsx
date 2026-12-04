import type { ReactNode } from 'react';
import { impactLabel } from '../design-system/impact-label';
import type { Change } from '../../shared/model/catalog.ts';
import { voteOutcomes, voteStages } from '../data/views';
import { shortDate } from '../design-system/format';
import { detailPath } from '../navigation/routes';

export function CatalogCard({ category, title, summary, collectives, date, dateLabel, result, impact, validity, href }: {
  category: string;
  title: string;
  summary?: string;
  collectives: readonly string[];
  date: string | null;
  dateLabel: string;
  result: ReactNode;
  impact: string;
  validity: string;
  href: string;
}) {
  return (
    <article className="catalog-card">
      <header className="catalog-card-meta">
        <span className="category">{category || 'Categoría sin documentar'}</span>
        <span>{dateLabel} {date ? <time dateTime={date}>{shortDate(date)}</time> : 'sin fecha documentada'}</span>
      </header>
      <div className="catalog-card-text">
        <a className="catalog-card-link" href={href}>
          <h3>{title}</h3>
          <span>Abrir ficha completa</span>
        </a>
        <p>{summary || 'Resumen pendiente de documentar.'}</p>
        <dl className="catalog-card-collectives">
          <dt>Colectivos afectados</dt>
          <dd>{collectives.length ? collectives.join(', ') : 'Pendientes de identificar'}</dd>
        </dl>
      </div>
      <dl className="catalog-card-facts">
        <div className="catalog-card-result">
          <dt>Resultado parlamentario</dt>
          <dd>{result}</dd>
        </div>
        <div><dt>Impacto en los derechos</dt><dd>{impact}</dd></div>
        <div><dt>Vigencia</dt><dd>{validity}</dd></div>
      </dl>
    </article>
  );
}

export function ChangeCard({ change, inCatalog = false }: { change: Change; inCatalog?: boolean }) {
  if (inCatalog) {
    const result = change.votes.length ? (
      <ul className="catalog-card-votes">
        {change.votes.map((vote) => (
          <li key={vote.id ?? vote.reference + (vote.subject ?? '')}>
            <span>{voteOutcomes[vote.outcome ?? 'unknown']}</span>
            <small>{vote.stage ? `${voteStages[vote.stage]}, ` : ''}{vote.chamber}</small>
          </li>
        ))}
      </ul>
    ) : 'Sin votación documentada';

    return <CatalogCard
      category={change.category}
      title={change.title}
      summary={change.summary}
      collectives={change.collectives}
      date={change.publishedOn}
      dateLabel="Publicación"
      result={result}
      impact={impactLabel(change)}
      validity={change.validity}
      href={detailPath(change.id)}
    />;
  }

  return (
    <article className="change-card">
      <div className="card-meta">
        <span className="category">{change.category}</span>
        <time dateTime={change.publishedOn}>{shortDate(change.publishedOn)}</time>
      </div>
      <h3><a href={detailPath(change.id)}>{change.title}</a></h3>
      <p>{change.summary}</p>
      <p className="initiative-collectives">{change.collectives.join(', ')}</p>
      <div className="card-facts">
        <span translate="no">{change.legalReference}</span>
        <span className="status-chip">{impactLabel(change)}</span>
        <span>{change.validity}</span>
        <span>Verificación documental</span>
      </div>
    </article>
  );
}

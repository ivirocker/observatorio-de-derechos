import { useId, useState, type ReactNode } from 'react';
import type { Evidence } from '../../shared/model/catalog.ts';
import { downloadResults } from '../data/export-results';
import { useTopicPreferences } from '../data/preferences';
import { formatDate } from '../design-system/format';
import { paths, withParams } from '../navigation/routes';
import { EvidenceLink } from './EvidenceLink';
import { EvidenceLinks, impactTone } from './ImpactAssessment';

export function RightOpening({ title, category, context, status, tone, impact, summary, children }: {
  title: string; category: string; context: ReactNode; status: string; tone?: string;
  impact: string; summary: string | null; children?: ReactNode;
}) {
  return <>
    <header className="right-header" data-tone={tone}>
      <p className="category">{category || 'Categoría pendiente de documentación'}</p>
      <h1>{title}</h1>
      <p className="right-context">{context}</p>
      <div className="right-badges">
        <span className="right-badge" data-tone={tone}>{status}</span>
        <span className="right-badge" data-tone={impactTone(impact)}>{impact}</span>
      </div>
    </header>
    <section className="right-summary" aria-labelledby="right-summary-heading">
      <h2 id="right-summary-heading">En pocas palabras</h2>
      <p>{summary ?? 'Resumen pendiente de documentación.'}</p>
      {children}
    </section>
  </>;
}

export function RightDates({ entries, sources }: {
  entries: readonly { label: string; date: string | null; references: readonly string[]; reason?: string | null }[];
  sources: readonly Evidence[];
}) {
  const heading = useId();
  return <section className="right-section" aria-labelledby={heading}>
    <h2 id={heading}>Fechas clave</h2>
    <dl className="right-dates">
      {entries.map(({ label, date, references, reason }) => <div key={label}>
        <dt>{label}</dt>
        <dd>{date ? <time dateTime={date}>{formatDate(date)}</time> : reason ?? 'Pendiente de documentación'}</dd>
        {references.length > 0 && <dd className="source-links"><EvidenceLinks sources={sources} ids={references} /></dd>}
      </div>)}
    </dl>
  </section>;
}

export function RightSources({ sources }: { sources: readonly Evidence[] }) {
  const heading = useId();
  return <section className="right-section" aria-labelledby={heading}>
    <h2 id={heading}>Fuentes oficiales</h2>
    {sources.length ? <details className="right-disclosure">
      <summary>Consultar fuentes y localizadores ({sources.length})</summary>
      <ul className="evidence-list">{sources.map((source) => <li key={source.id}>
        <EvidenceLink source={source} /><span>{source.locator}</span>
      </li>)}</ul>
    </details> : <p>Pendientes de documentación.</p>}
  </section>;
}

export function RightActions({ id, categories, version, record, sources, selection }: {
  id: string; categories: readonly string[]; version: string; record: Record<string, unknown>;
  sources: readonly Evidence[]; selection: { id: string } | { initiative: string };
}) {
  const [notice, setNotice] = useState('');
  const { topics, toggle, persistent } = useTopicPreferences();
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href);
      setNotice('Enlace copiado.');
    } catch {
      setNotice('Puedes copiar el enlace desde la barra de direcciones.');
    }
  }
  return <section className="right-section right-actions" aria-labelledby="right-actions-heading">
    <h2 id="right-actions-heading">Compartir y guardar</h2>
    <div className="actions">
      <button type="button" className="button" onClick={() => void copyLink()}>Copiar enlace</button>
      <a className="button" href={withParams(paths.compare, selection)}>Abrir comparador</a>
      {categories.map((category) => <button key={category} type="button" className="button" aria-pressed={topics.includes(category)}
        onClick={() => toggle(category)}>Seguir {category.toLocaleLowerCase('es')}</button>)}
      <button type="button" className="button" onClick={() => downloadResults('json', { version }, [{
        ficha: record, fuentes: sources, enlace: location.href,
      }])}>Exportar ficha en JSON</button>
      <button type="button" className="button" onClick={() => window.print()}>Imprimir o guardar PDF</button>
    </div>
    <div className="actions">
      <a className="text-link" href={withParams(paths.timeline, selection)}>Ver cronología de la ficha</a>
      <a className="text-link" href={withParams(paths.feedback, { id })}>Avisar de un error en la ficha</a>
    </div>
    <p role="status">{notice}{!persistent && ' El seguimiento se mantiene durante esta sesión.'}</p>
  </section>;
}

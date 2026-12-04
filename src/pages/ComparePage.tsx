import type { Catalog } from '../../shared/model/catalog.ts';
import { BeforeAfter } from '../components/BeforeAfter';
import { ImpactAssessment } from '../components/ImpactAssessment';
import { EmptyState, PageIntro } from '../components/Interface';
import { byPublication } from '../data/views';
import { detailPath, initiativePath, replaceParams } from '../navigation/routes';
import { useParliamentaryCut } from '../data/parliamentary';
import { InitiativeBadges, InitiativeComparison } from '../components/ParliamentaryRecord';

export function ComparePage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const changes = [...catalog.release.changes].sort(byPublication);
  const parliament = useParliamentaryCut();
  const initiativeId = params.get('initiative') ?? '';
  const initiative = parliament.data?.initiatives.find(({ id }) => id === initiativeId);
  const selected = params.get('id') ?? '';
  const change = changes.find(({ id }) => id === selected);
  const sources = change ? catalog.release.evidence.filter(({ id }) => change.references.includes(id)) : [];
  return (
    <section className="shell page content-section">
      {initiativeId && (initiative && parliament.data ? <article className="compare-result">
        <PageIntro title={initiative.title} />
        <InitiativeBadges row={initiative} />
        <a href={initiativePath(initiative.id)}>Abrir ficha completa</a>
        <InitiativeComparison row={initiative} sources={parliament.data.evidence} />
      </article> : <p role="status">{parliament.state === 'loading' ? 'Cargando propuesta…' : 'Propuesta no disponible.'}</p>)}
      {!initiativeId && <>
      <PageIntro title="Comparador antes y después" description="Selecciona una ficha y contrasta las dos situaciones jurídicas con sus fuentes." />
      {changes.length > 0 && <label className="field view-picker">
        <span>Ficha que quieres comparar</span>
        <select name="id" autoComplete="off" value={selected} onChange={(event) => replaceParams({ id: event.target.value })}>
          <option value="">Selecciona una ficha</option>
          {!change && selected && <option value={selected}>Ficha no disponible</option>}
          {changes.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>}
      {change ? <article className="compare-result">
        <div className="section-heading"><h2>{change.title}</h2><a className="text-link" href={detailPath(change.id)}>Abrir ficha completa</a></div>
        <BeforeAfter change={change} sources={sources} />
        <ImpactAssessment change={change} sources={sources} />
      </article> : <EmptyState>{selected ? 'La ficha solicitada no forma parte del corte.' : 'Elige una ficha para abrir sus redacciones y evidencias.'}</EmptyState>}
      </>}
      {!!parliament.data?.initiatives.length && <label className="field view-picker">
        <span>Comparar una propuesta con su situación anterior</span>
        <select name="initiative" value={initiativeId} onChange={(event) => replaceParams({ initiative: event.target.value })}>
          <option value="">Selecciona una iniciativa</option>
          {parliament.data.initiatives.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>}
    </section>
  );
}

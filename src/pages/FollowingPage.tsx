import type { Catalog } from '../../shared/model/catalog.ts';
import { ChangeCard } from '../components/ChangeCard';
import { InitiativeCard } from '../components/ParliamentaryRecord';
import { categoryLabel, useParliamentaryCut } from '../data/parliamentary';
import { rightsTaxonomy } from '../../shared/model/rights-taxonomy.ts';
import { EmptyState, PageIntro } from '../components/Interface';
import { useTopicPreferences } from '../data/preferences';
import { byPublication, frequencies, options } from '../data/views';
import { formatNumber } from '../design-system/format';

export function FollowingPage({ catalog }: { catalog: Catalog }) {
  const { topics, toggle, persistent } = useTopicPreferences();
  const parliament = useParliamentaryCut();
  const initiatives = parliament.data?.initiatives ?? [];
  const counts = frequencies(catalog.release.changes, (entry) => entry.category);
  for (const row of initiatives) for (const { categoryId } of row.categories) {
    const name = categoryLabel(categoryId);
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const choices = options([...counts.keys(), ...topics, ...Object.values(rightsTaxonomy).map(({ label }) => label)]);
  const results = catalog.release.changes.filter(({ category }) => topics.includes(category)).sort(byPublication);
  const proposals = initiatives.filter((row) => row.categories.some(({ categoryId }) => topics.includes(categoryLabel(categoryId))));
  const total = results.length + proposals.length;
  return (
    <section className="shell content-section page">
      <PageIntro title="Seguir temas" description="Elige los temas que quieras consultar juntos. Tu selección se guarda en este navegador." />
      <fieldset className="filters topic-preferences">
        <legend>Temas del Observatorio</legend>
        {choices.length > 0 ? choices.map((name) => <label key={name}>
          <input type="checkbox" checked={topics.includes(name)} onChange={() => toggle(name)} />
          <span>{name}</span><small>{formatNumber(counts.get(name) ?? 0)} fichas</small>
        </label>) : <p>Aún no hay temas disponibles.</p>}
      </fieldset>
      {!persistent && <p role="status">El navegador restringe el almacenamiento. La selección está disponible mientras permanezcas en el sitio.</p>}
      <section className="document-section result-list" aria-labelledby="following-results">
        <h2 id="following-results">Fichas de tus temas</h2>
        <p role="status">{formatNumber(total)} {total === 1 ? 'ficha' : 'fichas'}</p>
        {proposals.map((row) => <InitiativeCard key={row.id} row={row} />)}
        {total ? results.map((entry) => <ChangeCard key={entry.id} change={entry} />) :
          <EmptyState>{topics.length ? 'Tus temas no tienen fichas en el corte actual.' : 'Marca un tema para ver sus fichas.'}</EmptyState>}
      </section>
    </section>
  );
}

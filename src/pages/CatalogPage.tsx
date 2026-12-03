import { useMemo } from 'react';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { ChangeCard } from '../components/ChangeCard';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { dateFilterError, filterChanges, filtersFrom, options, searchIndex } from '../data/views';
import type { Filters } from '../data/views';
import { formatNumber } from '../design-system/format';
import { impactLabel } from '../design-system/impact-label';
import { paths, replaceParams } from '../navigation/routes';

export function CatalogPage({ changes, evidence, params }: { changes: readonly Change[]; evidence: readonly Evidence[]; params: URLSearchParams }) {
  const filters = filtersFrom(params);
  const index = useMemo(() => searchIndex(changes, evidence), [changes, evidence]);
  const mapsError = dateFilterError(filters);
  const matches = filterChanges(changes, filters, index);
  const parties = options(changes.flatMap((entry) => entry.votes.flatMap((vote) => vote.parties ?? [])));
  const controls = [
    { name: 'category', label: 'Tema', empty: 'Todos', options: options(changes.map((entry) => entry.category)) },
    { name: 'year', label: 'Año de publicación', empty: 'Todos', options: options(changes.map((entry) => entry.publishedOn.slice(0, 4))).reverse() },
    { name: 'collective', label: 'Colectivo', empty: 'Todos', options: options(changes.flatMap((entry) => entry.collectives)) },
    { name: 'impact', label: 'Impacto jurídico', empty: 'Todos', options: options(changes.map(impactLabel)) },
    { name: 'party', label: 'Partido documentado', empty: parties.length ? 'Todos' : 'Sin desglose', options: parties },
  ] as const;
  const set = (name: keyof Filters, value: string) => replaceParams({ ...filters, [name]: value });
  const filtered = Object.values(filters).some(Boolean);

  return (
    <section className="shell content-section page">
      <PageIntro title="Explorador de derechos" description="Busca fichas verificadas por tema, colectivo o referencia oficial." />
      <form className="filters catalog-filters" role="search" aria-label="Filtrar el catálogo" onSubmit={(event) => event.preventDefault()}>
        <label className="field query-field">
          <span>Buscar en el catálogo</span>
          <input name="q" type="search" autoComplete="off" maxLength={180} placeholder="Ej. vivienda, artículo 49, BOE-A-2024-3099…"
            value={filters.q} onChange={(event) => set('q', event.target.value)} />
        </label>
        <p className="search-help">Combina palabras o usa comillas para una frase exacta.</p>
        <div className="filter-grid">
          {controls.map(({ name, label, empty, options: values }) => (
            <FilterSelect key={name} name={name} label={label} empty={empty} value={filters[name]} options={values}
              disabled={name === 'party' && !parties.length && !filters.party} onChange={(value) => set(name, value)} />
          ))}
          <label className="field"><span>Publicado desde</span>
            <input name="from" type="date" autoComplete="off" value={filters.from}
              aria-invalid={Boolean(mapsError)} aria-describedby={mapsError ? 'publication-range-error' : undefined}
              onChange={(event) => set('from', event.target.value)} />
          </label>
          <label className="field"><span>Publicado hasta</span>
            <input name="to" type="date" autoComplete="off" value={filters.to}
              aria-invalid={Boolean(mapsError)} aria-describedby={mapsError ? 'publication-range-error' : undefined}
              onChange={(event) => set('to', event.target.value)} />
          </label>
        </div>
        {parties.length > 0 && <p className="search-help">El filtro por partido incluye votaciones con un grupo vinculado y un desglose documentado. Sus resultados dependen del desglose disponible.</p>}
        {mapsError && <p id="publication-range-error" role="alert">{mapsError}</p>}
      </form>
      <div className="results-header">
        <p role="status">{formatNumber(matches.length)} {matches.length === 1 ? 'resultado' : 'resultados'}</p>
        {filtered && <a className="text-link" href={paths.catalog}>Borrar filtros</a>}
      </div>
      {matches.length ? (
        <section aria-label="Resultados del catálogo" className="result-list">
          <h2 className="visually-hidden">Fichas encontradas</h2>
          {matches.map((record) => <ChangeCard key={record.id} change={record} />)}
        </section>
      ) : <EmptyState><p>No hay fichas que coincidan con la búsqueda.</p><a href={paths.catalog}>Ver todas las fichas</a></EmptyState>}
    </section>
  );
}

import { useState } from 'react';
import type { Change } from '../../shared/model/catalog.ts';
import { ChangeCard } from '../components/ChangeCard';

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('es');
}

export function CatalogPage({ changes }: { changes: readonly Change[] }) {
  const [query, setQuery] = useState('');
  const term = normalize(query.trim());
  const matches = term
    ? changes.filter(({ title, category, legalReference, summary, collectives }) =>
      normalize([title, category, legalReference, summary, ...collectives].join(' ')).includes(term),
    )
    : changes;

  return (
    <section className="shell content-section page">
      <h1>Catálogo normativo</h1>
      <p>Consulta las fichas del corte piloto por título, colectivo o referencia del BOE.</p>
      <div className="catalog-search">
        <label htmlFor="catalog-query">Buscar en el catálogo</label>
        <input id="catalog-query" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <p role="status">{matches.length} {matches.length === 1 ? 'resultado' : 'resultados'}</p>
      {matches.length ? (
        <section aria-label="Resultados del catálogo">
          <h2 className="visually-hidden">Fichas encontradas</h2>
          {matches.map((record) => <ChangeCard key={record.id} change={record} />)}
        </section>
      ) : <p>No hay fichas que coincidan con la búsqueda.</p>}
    </section>
  );
}

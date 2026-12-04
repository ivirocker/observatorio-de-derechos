import { useMemo } from 'react';
import type { Change, Evidence } from '../../shared/model/catalog.ts';
import { rightsTaxonomy, generalCollectives, isRightsCategory } from '../../shared/model/rights-taxonomy.ts';
import { ChangeCard } from '../components/ChangeCard';
import { InitiativeCard } from '../components/ParliamentaryRecord';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { dateFilterError, filterChanges, filtersFrom, options, searchIndex } from '../data/views';
import { downloadResults } from '../data/export-results';
import { chamberLabel, effectLabel, filteredInitiatives, groupLabel, initiativeDate, legalLabel, outcomeLabel, typeLabel,
  useParliamentaryCut, verificationLabel } from '../data/parliamentary';
import { formatNumber } from '../design-system/format';
import { impactLabel } from '../design-system/impact-label';
import { detailPath, initiativePath, paths, replaceParams, withParams } from '../navigation/routes';

const pageSize = 12;
const legacyCategories: Record<string, string> = {
  laboral: 'Derechos laborales', 'familia-y-conciliacion': 'Familia y conciliación',
  'proteccion-social': 'Prestaciones y protección social', 'igualdad-y-no-discriminacion': 'Igualdad y no discriminación',
  'derechos-ciudadanos': 'Derechos ciudadanos', vivienda: 'Vivienda', pensiones: 'Pensiones',
};
const categoryEntries = Object.entries(rightsTaxonomy).map(([id, entry]) => [id, entry.label] as const);
const quickLinks = [
  ['Derechos aprobados', { selection: 'normas' }], ['Propuestas rechazadas', { outcome: 'rejected' }],
  ['Derechos vigentes', { selection: 'normas', legal: 'in-force' }], ['Medidas derogadas', { legal: 'repealed' }],
  ['Propuestas pendientes', { outcome: 'pending' }], ['Ampliaciones', { effect: 'expansion' }],
  ['Restricciones', { effect: 'restriction' }], ['Autónomos', { category: 'autonomos' }],
  ['Trabajadores por cuenta ajena', { collective: 'trabajadores-cuenta-ajena' }],
] as const;
const collectiveGroups: Record<string, readonly string[]> = {
  'trabajadores-cuenta-ajena': ['personas-trabajadoras-con-contratos-de-duracion-determinada', 'personas-trabajadoras-con-salario-minimo',
    'personas-trabajadoras-donantes-en-vivo', 'personas-trabajadoras-con-incapacidad-permanente'],
  'trabajadores-temporales': ['personas-trabajadoras-con-contratos-de-duracion-determinada'],
  pensionistas: ['pensionistas-contributivos'], inquilinos: ['arrendatarios-arrendador-persona-fisica'],
  vulnerabilidad: ['hogares-vulnerabilidad-economica'], dependientes: ['personas-grado-iii-plus-dependencia'],
  'familias-monoparentales': ['permiso-cuidado-monoparental'], jovenes: ['jovenes-acceso-rgi-euskadi'],
};
const voteDirections = [['for', 'A favor'], ['against', 'En contra'], ['abstentions', 'Abstención']] as const;

export function CatalogPage({ changes, evidence, params, version }: {
  changes: readonly Change[]; evidence: readonly Evidence[]; params: URLSearchParams; version: string;
}) {
  const parliament = useParliamentaryCut();
  const data = parliament.data;
  const filters = filtersFrom(params);
  const index = useMemo(() => searchIndex(changes, evidence), [changes, evidence]);
  const error = dateFilterError(filters);
  const get = (name: string) => (params.get(name) ?? '').slice(0, 180);
  const selection = get('selection');
  const category = Object.hasOwn(legacyCategories, filters.category) ? legacyCategories[filters.category]! : filters.category;
  const checkedCategory = isRightsCategory(filters.category) ? filters.category :
    Object.entries(legacyCategories).find(([, label]) => label === filters.category)?.[0];
  const parties = options([...changes.flatMap((entry) => entry.votes.flatMap((vote) => vote.parties ?? [])),
    ...(data?.votes.flatMap((vote) => vote.parties.map(({ id }) => id)) ?? [])]);
  const proposalOnlyFilters = ['subcategory', 'legislature', 'type', 'outcome', 'proposer', 'group'];
  const family = Object.hasOwn(generalCollectives, filters.collective) ? filters.collective : '';
  const legacy = selection === 'propuestas' || proposalOnlyFilters.some(get) ? [] :
    filterChanges(changes, { ...filters, category: checkedCategory ? '' : category, collective: family ? '' : filters.collective }, index).filter((entry) => {
      if (checkedCategory && entry.categoryId !== checkedCategory && entry.category !== category) return false;
      if (family && !entry.collectiveIds?.some((id) => id === family || collectiveGroups[family]?.includes(id))) return false;
      const legal = get('legal');
      const status = entry.legalStatus ?? 'unknown';
      const byEffect: Record<string, string> = { expansion: 'Ganancia', restriction: 'Pérdida', mixed: 'Mixto', undetermined: 'Pendiente de evaluación' };
      const impact = byEffect[get('effect')];
      const chamber = get('chamber') === 'congress' ? 'Congreso de los Diputados' : 'Senado de España';
      return (!legal || status === legal || legal === 'in-force' && status === 'partly-in-force') &&
        (!get('effect') || impact === impactLabel(entry)) &&
        (!get('verification') || get('verification') === 'verified') &&
        (!get('documented') || get('documented') === (entry.references.length ? 'yes' : 'no')) &&
        (!get('chamber') || entry.votes.some((vote) => vote.chamber === chamber)) &&
        (!get('direction') || entry.votes.some((vote) => {
          if (get('chamber') && vote.chamber !== chamber) return false;
          const direction = get('direction');
          if (direction !== 'for' && direction !== 'against' && direction !== 'abstentions') return false;
          if (!filters.party) return (vote[direction] ?? 0) > 0;
          return vote.groups?.some((group) => group.parties.length === 1 && group.parties[0] === filters.party && (group[direction] ?? 0) > 0);
        }));
    });
  const impactParams = new URLSearchParams(params);
  const selectedImpact = Object.entries(effectLabel).find(([, label]) => label === filters.impact)?.[0];
  if (selectedImpact && !get('effect')) impactParams.set('effect', selectedImpact);
  const proposals = !data || error || selection === 'normas' || (filters.impact && !selectedImpact) ? [] :
    filteredInitiatives(data, impactParams);
  const rows = [
    ...legacy.map((row) => ({ kind: 'change' as const, day: row.publishedOn, row })),
    ...proposals.map((row) => ({ kind: 'initiative' as const, day: initiativeDate(row) ?? '', row })),
  ];
  if (!filters.q) rows.sort((a, b) => b.day.localeCompare(a.day));
  const page = Math.min(Math.max(1, Number.parseInt(get('page'), 10) || 1), Math.max(1, Math.ceil(rows.length / pageSize)));
  const current = Object.fromEntries(params);
  const set = (name: string, value: string) => replaceParams({ ...current, [name]: value, page: '' });
  const controls = [
    { name: 'year', label: 'Año de publicación', values: options([...changes.map((row) => row.publishedOn.slice(0, 4)),
      ...(data?.initiatives.flatMap((row) => initiativeDate(row)?.slice(0, 4) ?? []) ?? [])]).reverse() },
    { name: 'collective', label: 'Colectivo', values: options(changes.flatMap((entry) => entry.collectives)) },
    { name: 'impact', label: 'Impacto jurídico', values: options([...changes.map(impactLabel), effectLabel['no-direct-effect']]) },
    { name: 'party', label: 'Partido documentado', values: parties },
  ];
  const advanced = [
    ['subcategory', 'Subcategoría', options(checkedCategory ? rightsTaxonomy[checkedCategory as keyof typeof rightsTaxonomy].subcategories
      : Object.values(rightsTaxonomy).flatMap(({ subcategories }) => [...subcategories])).map((id) => [id, id.replaceAll('-', ' ')])],
    ['chamber', 'Cámara', Object.entries(chamberLabel)],
    ['legislature', 'Legislatura', options(data?.initiatives.map(({ legislature }) => legislature) ?? []).map((id) => [id, id.toUpperCase()])],
    ['type', 'Tipo de iniciativa', Object.entries(typeLabel)],
    ['outcome', 'Resultado parlamentario', Object.entries(outcomeLabel)],
    ['legal', 'Vigencia', Object.entries(legalLabel)],
    ['verification', 'Verificación', Object.entries(verificationLabel)],
    ['proposer', 'Proponente', options(data?.initiatives.flatMap(({ proposer }) => proposer?.text ?? []) ?? []).map((id) => [id, id])],
    ['group', 'Grupo parlamentario', options(data?.votes.flatMap(({ groups }) => groups.map(({ id }) => id)) ?? []).map((id) => [id, groupLabel(id)])],
    ['direction', 'Sentido del voto', voteDirections],
    ['documented', 'Fuentes oficiales', [['yes', 'Disponibles'], ['no', 'Pendientes']]],
  ] as const;

  const download = (format: 'csv' | 'json') => {
    const index = new Map([...evidence, ...(data?.evidence ?? [])].map((source) => [source.id, source.url]));
    const exports = rows.map(({ kind, day, row }) => kind === 'change' ? {
      tipo: 'norma', id: row.id, titulo: row.title, fecha: day, referencia: row.legalReference,
      verificacion: 'verified', fuentes: row.references.map((id) => index.get(id)), enlace: location.origin + location.pathname + detailPath(row.id),
    } : {
      tipo: 'iniciativa', id: row.id, titulo: row.title, fecha: day, referencia: row.dossier, resultado: row.outcome,
      verificacion: row.verification.status, fuentes: row.evidenceIds.map((id) => index.get(id)), enlace: location.origin + location.pathname + initiativePath(row.id),
    });
    downloadResults(format, { version, versionParlamentaria: data?.dataVersion ?? null, filtros: Object.fromEntries(params) }, exports);
  };
  return <section className="shell content-section page">
    <PageIntro title="Explorador de derechos" description="Consulta cambios jurídicos y propuestas parlamentarias documentadas." />
    <nav className="catalog-shortcuts" aria-label="Búsquedas frecuentes">
      {quickLinks.map(([label, query]) => <a key={label} href={withParams(paths.catalog, query)}>{label}</a>)}
    </nav>
    <form className="filters catalog-filters" role="search" aria-label="Filtrar el catálogo" onSubmit={(event) => event.preventDefault()}>
      <label className="field query-field">
        <span>Buscar en el catálogo</span>
        <input name="q" type="search" autoComplete="off" maxLength={180} placeholder="Ej. vivienda, artículo 49, reducción de jornada…"
          value={filters.q} onChange={(event) => set('q', event.target.value)} />
      </label>
      <div className="filter-grid">
        <label className="field"><span>Tema</span><select name="category" value={checkedCategory ?? filters.category} onChange={(event) =>
          replaceParams({ ...current, category: event.target.value, subcategory: '', page: '' })}>
          <option value="">Todos</option>
          {!checkedCategory && filters.category && <option value={filters.category}>{filters.category}</option>}
          {categoryEntries.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
        {controls.map(({ name, label, values }) => name === 'collective'
          ? <label className="field" key={name}><span>{label}</span><select value={filters.collective} name={name}
            onChange={(event) => set(name, event.target.value)}>
            <option value="">Todos</option>
            {filters.collective && !Object.hasOwn(generalCollectives, filters.collective) && !values.includes(filters.collective) &&
              <option value={filters.collective}>{filters.collective}</option>}
            <optgroup label="Colectivos generales">{Object.entries(generalCollectives).map(([id, title]) =>
              <option key={id} value={id}>{title}</option>)}</optgroup>
            <optgroup label="Ámbitos documentados">{values.map((title) => <option key={title} value={title}>{title}</option>)}</optgroup>
          </select></label>
          : <FilterSelect key={name} name={name} label={label} empty="Todos" value={get(name)} options={values} onChange={(value) => set(name, value)} />)}
        {(['from', 'to'] as const).map((key) => <label className="field" key={key}>
          <span>{key === 'from' ? 'Publicado desde' : 'Publicado hasta'}</span>
          <input name={key} type="date" value={filters[key]} aria-invalid={Boolean(error)} onChange={(event) => set(key, event.target.value)} />
        </label>)}
      </div>
      <details className="record-disclosure catalog-extra" open={advanced.some(([key]) => !!get(key)) || undefined}>
        <summary>Más filtros</summary>
        <div className="filter-grid">{advanced.map(([key, label, values]) => <label className="field" key={key}>
          <span>{label}</span><select name={key} value={get(key)} onChange={(event) => set(key, event.target.value)}>
            <option value="">Todos</option>
            {get(key) && !values.some(([id]) => id === get(key)) && <option value={get(key)}>{get(key)}</option>}
            {values.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select></label>)}</div>
      </details>
      <p className="search-help">Las fechas se refieren a la publicación de cada norma y al último hito de cada iniciativa.</p>
      {error && <p role="alert">{error}</p>}
      {parliament.state === 'failed' && <p role="status">Inventario parlamentario temporalmente no disponible.</p>}
    </form>
    <div className="results-header">
      <p role="status">{formatNumber(rows.length)} {rows.length === 1 ? 'resultado' : 'resultados'}</p>
      {params.size > 0 && <a className="text-link" href={paths.catalog}>Borrar filtros</a>}
    </div>
    {rows.length ? <>
      <div className="actions">
        <button type="button" className="button" onClick={() => download('csv')}>Exportar CSV</button>
        <button type="button" className="button" onClick={() => download('json')}>Exportar JSON</button>
      </div>
      <section aria-label="Resultados del catálogo" className="result-list">
        <h2 className="visually-hidden">Fichas encontradas</h2>
        {rows.slice((page - 1) * pageSize, page * pageSize).map(({ kind, row }) => kind === 'change' ?
          <ChangeCard key={row.id} change={row} inCatalog /> : <InitiativeCard key={row.id} row={row} />)}
      </section>
      {rows.length > pageSize && <nav className="actions" aria-label="Páginas de resultados">
        {page > 1 && <a className="button" href={withParams(paths.catalog, { ...current, page: String(page - 1) })}>Página anterior</a>}
        <span>Página {page} de {Math.ceil(rows.length / pageSize)}</span>
        {page * pageSize < rows.length && <a className="button" href={withParams(paths.catalog, { ...current, page: String(page + 1) })}>Página siguiente</a>}
      </nav>}
    </> : <EmptyState>{parliament.state === 'loading' ? 'Cargando iniciativas parlamentarias…' : 'No hay fichas que coincidan con la búsqueda.'}</EmptyState>}
  </section>;
}

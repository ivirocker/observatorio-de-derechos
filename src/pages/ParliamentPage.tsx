import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import type { CongressVote } from '../data/congress-votes';
import { normalized, options, voteOutcomes } from '../data/views';
import { formatNumber, shortDate } from '../design-system/format';
import { detailPath, initiativePath, paths, replaceParams, votePath } from '../navigation/routes';

const pageSize = 20;
const directions = { for: 'A favor', against: 'En contra', abstentions: 'Abstenciones' } as const;

export function ParliamentPage({ votes, params, related }: {
  votes: readonly CongressVote[]; params: URLSearchParams; related?: { id: string; kind: 'detail' | 'initiative' };
}) {
  const available = related ? votes.filter((vote) => related.kind === 'initiative'
    ? vote.initiativeIds.includes(related.id) : vote.changes.some((change) => change.id === related.id)) : votes;
  const year = params.get('year') ?? '';
  const legislature = params.get('legislature')?.toUpperCase() ?? '';
  const group = params.get('group') ?? '';
  const query = (params.get('q') ?? '').slice(0, 180);
  const direction = params.get('direction');
  const sense = direction === 'for' || direction === 'against' || direction === 'abstentions' ? direction : undefined;
  const groups = new Map(available.flatMap((vote) => vote.groups.map(({ id, label }) => [id, label] as const)));
  const set = (key: string, value: string) => replaceParams({
    q: query, year, legislature, group, direction: sense ?? '', [key]: value, page: key === 'page' ? value : '',
  });
  const terms = normalized(query).split(' ').filter(Boolean);
  const visible = available.filter((vote) => {
    const text = normalized([vote.title, vote.subject, 'inventory' in vote.record ? vote.record.inventory.dossier : '',
      ...vote.changes.flatMap(({ title, legalReference }) => [title, legalReference])].join(' '));
    if (!terms.every((term) => text.includes(term))) return false;
    if ((year && !vote.date.startsWith(year + '-')) || (legislature && vote.legislature !== legislature)) return false;
    return group
      ? vote.groups.some(({ id, tallies }) => id === group && (!sense || (tallies[sense] ?? 0) > 0))
      : !sense || (vote.tallies[sense] ?? 0) > 0;
  });
  const requestedPage = Number(params.get('page') ?? '1');
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pageCount) : 1;
  const resetPath = related ? (related.kind === 'initiative' ? initiativePath(related.id) : detailPath(related.id)) : paths.parliament;

  return <section className="shell page content-section">
    <PageIntro title="Votaciones del Congreso" description="Consulta qué se votó, el resultado y el recuento por grupo parlamentario cuando está documentado.">
      {related && <a className="text-link" href={paths.parliament}>Ver todas las votaciones</a>}
    </PageIntro>
    <div className="filters filter-grid vote-filters" role="group" aria-label="Filtrar votaciones">
      <label className="field"><span>Asunto o expediente</span><input type="search" maxLength={180} value={query} onChange={(event) => set('q', event.target.value)} /></label>
      <FilterSelect name="year" label="Año de votación" empty="Todos" value={year}
        options={options(available.map(({ date }) => date.slice(0, 4))).reverse()} onChange={(value) => set('year', value)} />
      <FilterSelect name="legislature" label="Legislatura" empty="Todas" value={legislature}
        options={options(available.map((vote) => vote.legislature).filter(Boolean))} onChange={(value) => set('legislature', value)} />
      <label className="field"><span>Grupo parlamentario</span><select name="group" value={group} onChange={(event) => set('group', event.target.value)}>
        <option value="">Todos</option>
        {group && !groups.has(group) && <option value={group}>{group} (sin coincidencias)</option>}
        {[...groups].sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label className="field"><span>Sentido del voto</span><select name="direction" value={sense ?? ''} onChange={(event) => set('direction', event.target.value)}>
        <option value="">Todos</option>
        {Object.entries(directions).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      {(query || year || legislature || group || sense) && <a className="text-link" href={resetPath}>Borrar filtros</a>}
    </div>
    <p className="result-count" role="status">{formatNumber(visible.length)} {visible.length === 1 ? 'votación documentada' : 'votaciones documentadas'}</p>
    {visible.length ? <ul className="vote-list">
      {visible.slice((page - 1) * pageSize, page * pageSize).map((vote) => <li key={vote.id}>
        <article className="vote-card">
          <div className="card-meta"><span>{vote.stage}</span><time dateTime={vote.date}>{shortDate(vote.date)}</time></div>
          <h2><a href={votePath(vote.id)}>{vote.title}</a></h2>
          {vote.subject && vote.subject !== vote.title && <p>{vote.subject}</p>}
          <div className="card-facts">
            <span className="status-chip">{voteOutcomes[vote.outcome]}</span>
            {vote.groups.length > 0 && <span>Desglose por grupo disponible</span>}
          </div>
        </article>
      </li>)}
    </ul> : <EmptyState>{related && !available.length
      ? 'Este expediente no tiene votaciones del Congreso documentadas en el corte.'
      : 'No hay votaciones documentadas con estos filtros.'}</EmptyState>}
    {pageCount > 1 && <div className="actions" role="group" aria-label="Páginas de votaciones">
      <button type="button" className="button" disabled={page === 1} onClick={() => set('page', String(page - 1))}>Anterior</button>
      <span>Página {formatNumber(page)} de {formatNumber(pageCount)}</span>
      <button type="button" className="button" disabled={page === pageCount} onClick={() => set('page', String(page + 1))}>Siguiente</button>
    </div>}
  </section>;
}

import type { Catalog } from '../../shared/model/catalog.ts';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { VoteBreakdown } from '../components/VoteBreakdown';
import { normalized, options, uniqueVotes, voteKey, voteOutcomes, voteStages } from '../data/views';
import { formatNumber, shortDate } from '../design-system/format';
import { detailPath, initiativePath, paths, replaceParams, votePath } from '../navigation/routes';
import { chamberLabel, groupLabel, useParliamentaryCut, voteStageLabel } from '../data/parliamentary';

export function ParliamentPage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const parliament = useParliamentaryCut();
  const parliamentary = parliament.data;
  const { changes, evidence } = catalog.release;
  const senateOrCongress = params.get('chamber') ?? '';
  const year = params.get('year') ?? '';
  const group = params.get('group') ?? '';
  const party = params.get('party') ?? '';
  const query = (params.get('q') ?? '').slice(0, 180);
  const representative = params.get('representative') ?? '';
  const direction = params.get('direction') ?? '';
  const sense = direction === 'for' || direction === 'against' || direction === 'abstentions' ? direction : undefined;
  const set = (key: string, value: string) => replaceParams({ ...Object.fromEntries(params), page: '', [key]: value });
  const requestedPage = Number(params.get('page') ?? '1');
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const legislature = params.get('legislature') ?? '';
  const votes = uniqueVotes(changes);
  const oldGroups = votes.flatMap(({ vote }) => vote.groups?.map(({ name }) => name) ?? []);
  const groups = options([...oldGroups, ...(parliamentary?.votes.flatMap((vote) => vote.groups.map(({ id }) => id)) ?? [])]);
  const parties = options([...votes.flatMap(({ vote }) => vote.parties ?? []),
    ...(parliamentary?.votes.flatMap((vote) => vote.parties.map(({ id }) => id)) ?? [])]);
  const identities = new Map(parliamentary?.votes.flatMap((vote) => vote.individual?.map((row) => [row.representativeId, row.name] as const) ?? []));
  const independent = parliamentary?.votes ?? [];
  const chambers = options([...votes.map(({ vote }) => vote.chamber), ...independent
    .map(({ chamber }) => votes.find(({ vote }) => vote.chamber.startsWith(chamberLabel[chamber]))?.vote.chamber ?? chamberLabel[chamber])]);
  const years = options([...votes.map(({ vote }) => vote.date.slice(0, 4)), ...independent.map(({ heldOn }) => heldOn.slice(0, 4))]).reverse();
  const matches = (subject: string) => normalized(subject).includes(normalized(query));
  const independentVisible = independent.filter((vote) =>
    matches(vote.subject + ' ' + (vote.dossier ?? '')) &&
    (!senateOrCongress || senateOrCongress.startsWith(chamberLabel[vote.chamber])) &&
    (!year || vote.heldOn.startsWith(year + '-')) && (!legislature || vote.legislature === legislature) &&
    (!group || vote.groups.some(({ id, tallies }) => id === group && (!sense || (tallies[sense] ?? 0) > 0))) &&
    (!party || vote.parties.some(({ id, tallies }) => id === party && (!sense || (tallies[sense] ?? 0) > 0))) &&
    (!representative || vote.individual?.some((person) => person.representativeId === representative &&
      (!sense || person.direction === sense) && (!group || person.groupId === group) && (!party || person.partyId === party))) &&
    (!sense || (vote.tallies[sense] ?? 0) > 0)).sort((a, b) => b.heldOn.localeCompare(a.heldOn));
  const filteredInitiativeById = new Map(parliamentary?.initiatives.map((row) => [row.id, row]));
  const independentPageSize = 20;
  const pageCount = Math.max(1, Math.ceil(independentVisible.length / independentPageSize));
  const currentPage = Math.min(pageCount, page);
  const independentPage = independentVisible.slice((currentPage - 1) * independentPageSize, currentPage * independentPageSize);
  const visible = votes.filter(({ vote }) =>
    matches(vote.subject ?? '') && !representative && (!group || vote.groups?.some((row) => row.name === group && (!sense || (row[sense] ?? 0) > 0))) &&
    (!party || vote.groups?.some((row) => row.parties.includes(party) && (!sense || row.parties.length === 1 && (row[sense] ?? 0) > 0))) &&
    (!sense || (vote[sense] ?? 0) > 0) && (!legislature || vote.legislature?.toLowerCase() === legislature) &&
    (!senateOrCongress || vote.chamber === senateOrCongress) && (!year || vote.date.startsWith(year + '-')));
  const sources = new Map(evidence.map((source) => [source.id, source]));
  const initiatives = changes.flatMap((change) =>
    (change.documentedActions ?? []).filter(({ role }) => role === 'initiative').map((action) => ({ change, action })),
  ).sort((a, b) => b.action.eventOn.localeCompare(a.action.eventOn));

  return (
    <section className="shell page content-section">
      <PageIntro title="Actividad parlamentaria" description="Votaciones acreditadas por las cámaras, también de propuestas que no llegaron a convertirse en ley.">
        <div className="actions">
          <a className="button" href={paths.radar}>Abrir radar parlamentario</a>
          <a className="text-link" href={paths.methodology}>Criterios de atribución</a>
        </div>
      </PageIntro>
      <div className="filters filters-inline" role="group" aria-label="Filtrar votaciones">
        <label className="field"><span>Objeto o expediente</span><input type="search" maxLength={180} value={query} onChange={(event) => set('q', event.target.value)} /></label>
        <FilterSelect name="chamber" label="Cámara" empty="Todas" value={senateOrCongress} options={chambers}
          onChange={(value) => set('chamber', value)} />
        <FilterSelect name="year" label="Año de votación" empty="Todo el periodo" value={year} options={years}
          onChange={(value) => set('year', value)} />
        <FilterSelect name="legislature" label="Legislatura" empty="Todas" value={legislature}
          options={options([...votes.flatMap(({ vote }) => vote.legislature?.toLowerCase() ?? []), ...independent.map((vote) => vote.legislature)])}
          onChange={(value) => set('legislature', value)} />
        <label className="field"><span>Grupo parlamentario</span><select name="group" value={group}
          onChange={(event) => set('group', event.target.value)}>
          <option value="">Todos</option>{groups.map((id) => <option key={id} value={id}>{groupLabel(id)}</option>)}
        </select></label>
        <FilterSelect name="party" label="Partido acreditado" empty="Todos" value={party} options={parties} onChange={(value) => set('party', value)} />
        <label className="field"><span>Sentido del voto</span><select name="direction" value={direction} onChange={(event) => set('direction', event.target.value)}>
          <option value="">Todos</option><option value="for">A favor</option><option value="against">En contra</option><option value="abstentions">Abstención</option>
        </select></label>
        {identities.size > 0 && <label className="field"><span>Representante</span><select name="representative" value={representative} onChange={(event) => set('representative', event.target.value)}>
          <option value="">Todos</option>{[...identities].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>}
      </div>
      <p className="result-count" role="status">{formatNumber(visible.length + independentVisible.length)} {visible.length + independentVisible.length === 1 ? 'votación documentada' : 'votaciones documentadas'}</p>
      {independentVisible.length > 0 && <section className="document-section">
        <h2>Votaciones del inventario parlamentario</h2>
        <ul className="evidence-list">{independentPage.map((vote) => <li key={vote.id}>
          <time dateTime={vote.heldOn}>{shortDate(vote.heldOn)}</time>
          <h3><a href={votePath(vote.id)}>{voteStageLabel[vote.stage]}</a></h3>
          <p>{vote.subject}</p>
          {vote.initiativeIds.map((id) => {
            const row = filteredInitiativeById.get(id);
            return row && <a key={id} href={initiativePath(id)}>{row.title}</a>;
          })}
        </li>)}</ul>
        {pageCount > 1 && <div className="actions" role="group" aria-label="Páginas del inventario">
          <button type="button" className="button" disabled={currentPage === 1} onClick={() => set('page', String(currentPage - 1))}>Anterior</button>
          <span>Página {formatNumber(currentPage)} de {formatNumber(pageCount)}</span>
          <button type="button" className="button" disabled={currentPage === pageCount} onClick={() => set('page', String(currentPage + 1))}>Siguiente</button>
        </div>}
      </section>}
      {parliament.state === 'failed' && <p role="status">Inventario independiente temporalmente no disponible.</p>}
      {visible.length ? (
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Votaciones con resultado documentado">
          <table className="data-table parliament-table" role="table">
            <caption className="visually-hidden">Resultados agregados y fuentes de las votaciones parlamentarias</caption>
            <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Fecha y cámara</th><th scope="col" role="columnheader">Asunto y fase</th><th scope="col" role="columnheader">Resultado</th><th scope="col" role="columnheader">Fuentes y fichas</th></tr></thead>
            <tbody role="rowgroup">{visible.map(({ vote, changes: records }) => {
              const act = sources.get(vote.reference);
              return <tr key={voteKey(vote)} role="row">
                <th scope="row" role="rowheader"><time dateTime={vote.date}>{shortDate(vote.date)}</time><span>{vote.chamber}</span>
                  {vote.legislature && <small>{vote.legislature} legislatura</small>}
                  {vote.sessionKey && <small>{vote.sessionKey.startsWith('pleno-') ? 'Sesión plenaria' : vote.sessionKey}</small>}
                </th>
                <td role="cell">{vote.subject ?? 'Asunto pendiente de documentar'}<span>{vote.stage ? voteStages[vote.stage] : 'Fase pendiente'}</span></td>
                <td role="cell">
                  {vote.outcome && <strong>{voteOutcomes[vote.outcome]}</strong>}
                  <dl className="vote-tallies">
                    <div><dt>A favor</dt><dd>{formatNumber(vote.for)}</dd></div>
                    <div><dt>En contra</dt><dd>{formatNumber(vote.against)}</dd></div>
                    <div><dt>Abstenciones</dt><dd>{vote.abstentions === null ? 'Sin desglose' : formatNumber(vote.abstentions)}</dd></div>
                    <div><dt>Emitidos</dt><dd>{formatNumber(vote.total)}</dd></div>
                  </dl>
                  <VoteBreakdown vote={vote} evidence={evidence} />
                </td>
                <td className="source-links" role="cell">
                  {act ? <a href={act.url}>Consultar el acta <span className="visually-hidden">de {vote.chamber} del {shortDate(vote.date)}</span></a>
                    : <span>Acta pendiente de enlazar.</span>}
                  {vote.id && <a href={votePath(vote.id)}>Ficha de la votación</a>}
                  {records.map((change) => <a key={change.id} href={detailPath(change.id)}>{change.title}</a>)}
                </td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      ) : !independentVisible.length && <EmptyState>No hay votaciones documentadas con estos filtros.</EmptyState>}
      <section className="document-section" aria-labelledby="initiatives-heading">
        <h2 id="initiatives-heading">Iniciativas documentadas</h2>
        <p>El <a href={paths.radar}>radar parlamentario</a> muestra la fase de los expedientes revisados. El desglose de votos se publica por grupo cuando existe evidencia documental.</p>
        {initiatives.length > 0 && <ul className="evidence-list">{initiatives.map(({ change, action }) => (
          <li key={change.id + '/' + action.id}>
            <h3><a href={detailPath(change.id)}>{change.title}</a></h3>
            <span>{action.actor} / <time dateTime={action.eventOn}>{shortDate(action.eventOn)}</time></span>
            <p>{action.text}</p>
            {action.references.map((id) => {
              const source = sources.get(id);
              return source && <a key={id} href={source.url}>{source.title}</a>;
            })}
          </li>
        ))}</ul>}
      </section>
    </section>
  );
}

import type { Catalog } from '../../shared/model/catalog.ts';
import { EmptyState, FilterSelect, PageIntro } from '../components/Interface';
import { VoteBreakdown } from '../components/VoteBreakdown';
import { options, uniqueVotes, voteKey, voteOutcomes, voteStages } from '../data/views';
import { formatNumber, shortDate } from '../design-system/format';
import { detailPath, paths, replaceParams } from '../navigation/routes';

export function ParliamentPage({ catalog, params }: { catalog: Catalog; params: URLSearchParams }) {
  const { changes, evidence } = catalog.release;
  const senateOrCongress = params.get('chamber') ?? '';
  const year = params.get('year') ?? '';
  const votes = uniqueVotes(changes);
  const visible = votes.filter(({ vote }) =>
    (!senateOrCongress || vote.chamber === senateOrCongress) && (!year || vote.date.startsWith(year + '-')));
  const sources = new Map(evidence.map((source) => [source.id, source]));
  const initiatives = changes.flatMap((change) =>
    (change.documentedActions ?? []).filter(({ role }) => role === 'initiative').map((action) => ({ change, action })),
  ).sort((a, b) => b.action.eventOn.localeCompare(a.action.eventOn));

  return (
    <section className="shell page content-section">
      <PageIntro title="Actividad parlamentaria" description="Votaciones vinculadas a las fichas del corte y acreditadas con fuentes de cada cámara.">
        <div className="actions">
          <a className="button" href={paths.radar}>Abrir radar parlamentario</a>
          <a className="text-link" href={paths.methodology}>Criterios de atribución</a>
        </div>
      </PageIntro>
      <div className="filters filters-inline" role="group" aria-label="Filtrar votaciones">
        <FilterSelect name="chamber" label="Cámara" empty="Todas" value={senateOrCongress} options={options(votes.map(({ vote }) => vote.chamber))}
          onChange={(value) => replaceParams({ chamber: value, year })} />
        <FilterSelect name="year" label="Año de votación" empty="Todo el periodo" value={year} options={options(votes.map(({ vote }) => vote.date.slice(0, 4))).reverse()}
          onChange={(value) => replaceParams({ chamber: senateOrCongress, year: value })} />
      </div>
      <p className="result-count" role="status">{formatNumber(visible.length)} {visible.length === 1 ? 'votación documentada' : 'votaciones documentadas'}</p>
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
                  {records.map((change) => <a key={change.id} href={detailPath(change.id)}>{change.title}</a>)}
                </td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      ) : <EmptyState>No hay votaciones documentadas con estos filtros.</EmptyState>}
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

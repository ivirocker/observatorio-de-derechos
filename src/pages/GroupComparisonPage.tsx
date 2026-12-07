import { SectionHero } from '../components/SectionHero';
import { useMemo, useRef, useState } from 'react';
import { voteTopicEntries, isVoteTopic } from '../../shared/model/vote-topics.ts';
import { comparisonGroups, compareCongressGroups, comparisonKinds, comparisonLabels, type GroupPosition } from '../data/group-comparison';
import { voteDirections } from '../data/vote-distribution';
import type { CongressVote } from '../data/congress-votes';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { EmptyState, FilterSelect } from '../components/Interface';
import { VoteOutcome } from '../components/CongressResult';
import { formatNumber, shortDate } from '../design-system/format';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 15;
const maxGroups = 4;
const summaryColors = ['for','against','abstentions','split','zero'] as const;

function PositionCell({ position, fullLabels = false }: { position: GroupPosition; fullLabels?: boolean }) {
  return <div className="comparison-position">
    <strong className="comparison-position-label" data-direction={position.kind}>{comparisonLabels[position.kind]}</strong>
    {position.tallies && <dl className="comparison-numbers">
      {voteDirections.map(([key,label]) => <div key={key} data-direction={key}><dt>{key === 'abstentions' && !fullLabels ? 'Abst.' : label}</dt><dd>{position.tallies![key] === null ? 'Sin dato' : formatNumber(position.tallies![key]!)}</dd></div>)}
    </dl>}
  </div>;
}

export default function GroupComparisonPage({ votes, params }: { votes: readonly CongressVote[]; params: URLSearchParams }) {
  const options = useMemo(() => comparisonGroups(votes), [votes]);
  const years = useMemo(() => [...new Set(votes.map(vote => vote.date.slice(0,4)))].sort().reverse(), [votes]);
  const requestedTopic = params.get('topic') ?? '';
  const topic = isVoteTopic(requestedTopic) ? requestedTopic : '';
  const year = params.get('year') ?? '';
  const onlyDisagreements = params.get('discrepancias') === '1';
  const [copyFeedback, setCopyFeedback] = useState<{ url: string; copied: boolean }>();
  const shareInput = useRef<HTMLInputElement>(null);
  const requested = new Set((params.get('groups') ?? '').split(','));
  const selected = options.filter(group => requested.has(group.key)).slice(0,maxGroups);
  const selectedKeys = selected.map(group => group.key);
  const matching = votes.filter(vote => (!topic || vote.topics.includes(topic)) && (!year || vote.date.startsWith(year + '-')));
  const result = compareCongressGroups(matching, selected, onlyDisagreements);
  const pageCount = Math.max(1, Math.ceil(result.rows.length / pageSize));
  const asked = Number(params.get('page') ?? '1');
  const currentPage = Number.isSafeInteger(asked) && asked > 0 ? Math.min(asked,pageCount) : 1;
  const pageRows = result.rows.slice((currentPage-1)*pageSize, currentPage*pageSize);
  const criteria = { topic, year, groups: selectedKeys.join(','), discrepancias: onlyDisagreements ? '1' : '' };
  const set = (key: string, value: string) => replaceParams({ ...criteria, [key]: value, page: key === 'page' ? value : '' });
  const back = withParams(paths.compare, { ...criteria, page: currentPage > 1 ? String(currentPage) : '' });
  const shareUrl = new URL(back, window.location.href).href;
  async function copyComparison() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Portapapeles no disponible');
      await navigator.clipboard.writeText(shareUrl);
      setCopyFeedback({ url: shareUrl, copied: true });
    } catch {
      setCopyFeedback({ url: shareUrl, copied: false });
      shareInput.current?.focus();
      shareInput.current?.select();
    }
  }
  const toggle = (key: string) => set('groups', (selectedKeys.includes(key) ? selectedKeys.filter(item => item !== key) : [...selectedKeys,key].slice(0,maxGroups)).join(','));
  return <section className="shell page content-section section-screen group-comparison">
    <SectionHero title="Cómo vota cada partido" kicker="Comparador de grupos" art="compare"
      lines={['Las mismas votaciones.', 'Cada grupo, su voto.']}
      description="Compara las votaciones de los grupos parlamentarios por tema y periodo."
      coverage={<span>Cobertura parcial del Congreso desde 2020. Los datos corresponden a grupos parlamentarios, que pueden reunir a varios partidos.</span>} />
    <div className="comparison-controls vote-search">
      <div className="filter-grid">
        <label className="field"><span>Tema</span><select aria-label="Tema" value={topic} onChange={event => set('topic',event.target.value)}>
          <option value="">Todos los temas</option>
          {voteTopicEntries.map(([id,label]) => <option value={id} key={id}>{label}</option>)}
        </select></label>
        <FilterSelect name="year" label="Periodo" empty="Desde 2020" options={years} value={year} onChange={value => set('year',value)} />
      </div>
      <fieldset className="comparison-groups-picker">
        <legend>Elige entre 2 y 4 grupos parlamentarios</legend>
        <div className="comparison-options">
          {options.map(group => <label key={group.key}><input type="checkbox" checked={selectedKeys.includes(group.key)} disabled={selected.length >= maxGroups && !selectedKeys.includes(group.key)} onChange={() => toggle(group.key)} /><span>{group.label}</span></label>)}
        </div>
        <p className="vote-source-note">{selected.length} de 4 seleccionados. Se conservan las denominaciones de los grupos del catálogo; no se atribuyen votos individuales a partidos de una coalición.</p>
        {selected.length > 0 && <button type="button" className="button" onClick={() => set('groups','')}>Limpiar selección</button>}
      </fieldset>
      <div className="comparison-extra">
        <label className="comparison-disagreements"><input type="checkbox" checked={onlyDisagreements} onChange={event => set('discrepancias', event.target.checked ? '1' : '')} /> Solo votaciones en las que los grupos discrepan</label>
        <p className="vote-source-note">Se consideran discrepancias cuando al menos dos grupos registran conjuntos distintos de sentidos de voto. Deben constar las tres cifras de todos los grupos elegidos. Un grupo sin votos en estos sentidos no constituye por sí solo una discrepancia.</p>
        {selected.length >= 2 && <>
          <div className="comparison-share">
            <label className="field"><span>Enlace directo de la comparación</span><input ref={shareInput} type="url" readOnly value={shareUrl} onFocus={event => event.currentTarget.select()} /></label>
            <button type="button" className="button" onClick={() => void copyComparison()}>Copiar enlace</button>
          </div>
          <p className="vote-source-note">El enlace conserva tema, periodo, grupos y filtro de discrepancias. Los datos se consultan en el catálogo disponible al abrirlo.</p>
          {copyFeedback?.url === shareUrl && <p className="comparison-copy-feedback" aria-live="polite">{copyFeedback.copied ? 'Enlace copiado. Ya puedes compartirlo.' : 'No se pudo copiar automáticamente. Selecciona y copia el enlace.'}</p>}
        </>}
      </div>
    </div>
    {selected.length < 2 ? <EmptyState>Selecciona al menos dos grupos para comparar sus votos.</EmptyState> :
      result.rows.length === 0 ? <EmptyState>{onlyDisagreements && result.totalCount > 0 ? 'No hay discrepancias documentadas con recuento completo para esta selección. Desactiva el filtro para ver todos los actos.' : 'No hay votaciones documentadas para el tema y periodo seleccionados.'}</EmptyState> : <>
      <section className="comparison-overview" aria-labelledby="comparison-summary-heading">
        <h2 id="comparison-summary-heading">Resumen sobre las mismas votaciones</h2>
        <p role="status">{formatNumber(result.rows.length)} {onlyDisagreements ? 'actos con discrepancias documentadas' : 'actos del catálogo'} · {formatNumber(result.commonCount)} con recuento completo de todos los grupos elegidos.</p>
        <p className="vote-source-note">{formatNumber(result.disagreementCount)} actos con discrepancias documentadas de {formatNumber(result.totalCount)} actos del tema y periodo. {onlyDisagreements && 'El resumen se limita a estas discrepancias. ' }Cada acto cuenta una vez por grupo. Solo se resumen las votaciones con las tres cifras disponibles en todos los grupos seleccionados. «Voto dividido» significa que hubo votos en más de un sentido. No se mide apoyo a derechos ni se extrapola a votaciones no documentadas.</p>
        {result.commonCount > 0 ? <div className="comparison-summaries">
          {result.summaries.map(summary => <article className="comparison-summary" key={summary.key}>
            <h3>{summary.label}</h3>
            <svg className="comparison-summary-bar" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              {summaryColors.map((kind,index) => {
                const start = summaryColors.slice(0,index).reduce((sum,k) => sum + summary.counts[k],0) / result.commonCount * 100;
                return summary.counts[kind] > 0 && <rect key={kind} data-direction={kind} x={start} y="0" width={summary.counts[kind] / result.commonCount * 100} height="8" />;
              })}
            </svg>
            <dl className="comparison-summary-counts">
              {comparisonKinds.map(kind => <div key={kind} data-direction={kind}><dt>{comparisonLabels[kind]}</dt><dd>{formatNumber(summary.counts[kind])}</dd></div>)}
            </dl>
            <p className="vote-source-note">Recuento completo propio: {formatNumber(summary.complete)} de {formatNumber(result.rows.length)} actos.</p>
          </article>)}
        </div> : <p>No hay actos con recuento completo de todos los grupos elegidos. Puedes consultar los recuentos individuales disponibles más abajo.</p>}
      </section>
      <section className="comparison-matrix" aria-labelledby="comparison-matrix-heading">
        <h2 id="comparison-matrix-heading">Votaciones, una a una</h2>
        <p className="vote-source-note">La misma votación para todos los grupos. «Sin recuento completo» no equivale a abstenerse ni a no participar; puede indicar que el grupo no existía en esa legislatura o que falta información. Consulta la ficha para saber qué significaba cada sentido.</p>
        <div className="comparison-table-scroll" role="region" aria-label="Tabla comparativa desplazable" tabIndex={0}>
          <table className="comparison-table" aria-label="Votaciones por grupos seleccionados">
            <thead><tr><th scope="col">Votación</th>{selected.map(group => <th scope="col" key={group.key}>{group.label}</th>)}</tr></thead>
            <tbody>{pageRows.map(({ vote, positions }) => <tr key={vote.id}>
              <th scope="row"><time dateTime={vote.date}>{shortDate(vote.date)}</time><a href={withParams(votePath(vote.id), { volver: back })}>{citizenVoteTitle(vote)}</a><span className="comparison-stage">{vote.stage}</span><VoteOutcome vote={vote}/></th>
              {positions.map((position,index) => <td key={selected[index]!.key}><PositionCell position={position}/></td>)}
            </tr>)}</tbody>
          </table>
        </div>
        <ul className="comparison-mobile-list" role="list" aria-label="Comparación de votaciones">
          {pageRows.map(({ vote, positions }) => <li key={vote.id}>
            <article className="comparison-mobile-card">
              <header>
                <time dateTime={vote.date}>{shortDate(vote.date)}</time>
                <h3><a href={withParams(votePath(vote.id), { volver: back })}>{citizenVoteTitle(vote)}</a></h3>
                <span className="comparison-stage">{vote.stage}</span>
                <VoteOutcome vote={vote}/>
              </header>
              <ul className="comparison-mobile-groups" role="list" aria-label="Grupos parlamentarios seleccionados">
                {positions.map((position,index) => <li key={selected[index]!.key}>
                  <h4>{selected[index]!.label}</h4>
                  <PositionCell position={position} fullLabels/>
                </li>)}
              </ul>
            </article>
          </li>)}
        </ul>
        {pageCount > 1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de comparación">
          <button type="button" className="button" disabled={currentPage === 1} onClick={() => set('page',String(currentPage-1))}>Anterior</button>
          <span>Página {formatNumber(currentPage)} de {formatNumber(pageCount)}</span>
          <button type="button" className="button" disabled={currentPage === pageCount} onClick={() => set('page',String(currentPage+1))}>Siguiente</button>
        </div>}
      </section>
    </>}
  </section>;
}

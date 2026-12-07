import { SectionHero } from '../components/SectionHero';
import { useEffect, useMemo, useRef, useState } from 'react';
import { voteTopicEntries, voteTopics, isVoteTopic } from '../../shared/model/vote-topics.ts';
import { comparisonGroups, compareCongressGroups, comparisonKinds, comparisonLabels, unattributedGroupKey, type GroupPosition } from '../data/group-comparison';
import { voteDirections, type VoteTallies } from '../data/vote-distribution';
import type { CongressVote } from '../data/congress-votes';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { isProjectReturn, projectReturnQuestion, voteDecision } from '../data/vote-decision';
import { EmptyState, FilterSelect } from '../components/Interface';
import { VoteOutcome } from '../components/CongressResult';
import { formatNumber, shortDate } from '../design-system/format';
import { paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 15;
const maxGroups = 4;
const summaryColors = ['for','against','abstentions','split','zero'] as const;
const positionLabels = { ...comparisonLabels, for:'A favor', against:'En contra', abstentions:'Abstención', missing:'Sin datos completos' } as const;

function ComparisonOutcome({ vote }: { vote: CongressVote }) {
  // For a rejected return, the outcome already names the formal decision. An approved
  // return still needs both labels to distinguish the amendment from the project.
  return <>
    <VoteOutcome vote={vote} showFormalLabel={voteDecision(vote).outcome !== 'continues'}/>
    {isProjectReturn(vote) && <p className="vote-source-note"><strong>Qué se votó:</strong> {projectReturnQuestion}</p>}
  </>;
}

function focusResults(heading: HTMLHeadingElement | null) {
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: 'center', behavior: 'instant' });
}

function PositionLabel({ position }: { position: GroupPosition }) {
  return <strong className="comparison-position-label" data-direction={position.kind}>{positionLabels[position.kind]}</strong>;
}
function PositionNumbers({ tallies }: { tallies: VoteTallies }) {
  return <dl className="comparison-numbers">
    {voteDirections.map(([key,label]) => <div key={key} data-direction={key}><dt>{label}</dt><dd>{tallies[key] === null ? 'Sin dato' : formatNumber(tallies[key]!)}</dd></div>)}
  </dl>;
}

export default function GroupComparisonPage({ votes, params }: { votes: readonly CongressVote[]; params: URLSearchParams }) {
  const options = useMemo(() => comparisonGroups(votes), [votes]);
  const years = useMemo(() => [...new Set(votes.map(vote => vote.date.slice(0,4)))].sort().reverse(), [votes]);
  const requestedTopic = params.get('topic') ?? '';
  const topic = isVoteTopic(requestedTopic) ? requestedTopic : '';
  const requestedYear = params.get('year') ?? '';
  const year = /^20\d{2}$/.test(requestedYear) ? requestedYear : '';
  const onlyDisagreements = params.get('discrepancias') === '1';
  const [copyFeedback, setCopyFeedback] = useState<{ url: string; copied: boolean }>();
  const shareInput = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLDetailsElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pendingPageFocus = useRef<number | null>(null);
  const requested = new Set((params.get('groups') ?? '').split(','));
  const selected = options.filter(group => requested.has(group.key)).slice(0,maxGroups);
  const selectedKeys = selected.map(group => group.key);
  const matching = votes.filter(vote => (!topic || vote.topics.includes(topic)) && (!year || vote.date.startsWith(year + '-')));
  const result = compareCongressGroups(matching, selected, onlyDisagreements);
  const pageCount = Math.max(1, Math.ceil(result.rows.length / pageSize));
  const asked = Number(params.get('page') ?? '1');
  const currentPage = Number.isSafeInteger(asked) && asked > 0 ? Math.min(asked,pageCount) : 1;
  useEffect(() => {
    if (pendingPageFocus.current !== currentPage) return;
    pendingPageFocus.current = null;
    focusResults(heading.current);
  }, [currentPage]);
  const pageRows = result.rows.slice((currentPage-1)*pageSize, currentPage*pageSize);
  const criteria = { topic, year, groups: selectedKeys.join(','), discrepancias: onlyDisagreements ? '1' : '' };
  const set = (key: string, value: string) => replaceParams({ ...criteria, [key]: value, page: key === 'page' ? value : '' });
  const goToPage = (page: number) => {
    pendingPageFocus.current = page;
    set('page', String(page));
  };
  const back = withParams(paths.compare, { ...criteria, page: currentPage > 1 ? String(currentPage) : '' });
  const shareUrl = new URL(back, window.location.href).href;
  async function shareComparison() {
    if (navigator.share) {
      try { await navigator.share({ title:'Cómo votan los grupos', url:shareUrl }); return; }
      catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return; }
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Portapapeles no disponible');
      await navigator.clipboard.writeText(shareUrl);
      setCopyFeedback({ url: shareUrl, copied: true });
    } catch {
      setCopyFeedback({ url: shareUrl, copied: false });
      requestAnimationFrame(() => { shareInput.current?.focus(); shareInput.current?.select(); });
    }
  }
  const toggle = (key: string) => set('groups', (selectedKeys.includes(key) ? selectedKeys.filter(item => item !== key) : [...selectedKeys,key].slice(0,maxGroups)).join(','));
  const hasSelection = selected.length >= 2;
  const summaryText = result.eligibleCount > 0
    ? 'Los grupos discrepan en ' + formatNumber(result.disagreementCount) + ' de ' + formatNumber(result.eligibleCount) + (result.eligibleCount === 1 ? ' votación' : ' votaciones') + ' con recuento completo.'
    : 'No hay votaciones con recuento completo de todos los grupos elegidos.';
  const missingGroups = new Intl.ListFormat('es', { style: 'long', type: 'conjunction' })
    .format(result.groupsWithoutCompleteCounts.map(group => group.label));
  const summary = hasSelection ? 'Cambiar grupos' : 'Elegir grupos';
  const groupTitle = 'Grupos parlamentarios seleccionados';
  return <section className="shell page content-section section-screen group-comparison">
    <SectionHero title="Cómo votan los grupos" kicker="Comparador de grupos" art="compare"
      lines={['Las mismas votaciones.', 'Cada grupo, su voto.']}
      description="Compara cómo votaron los grupos parlamentarios en un mismo asunto."
      coverage={<span>Cobertura parcial del Congreso desde 2020. Un grupo parlamentario puede reunir a varios partidos.</span>} />
    <div className="comparison-controls">
      <div className="comparison-selection">
        {selected.length ? <ul className="comparison-selected" aria-label={groupTitle}>
          {selected.map(group=><li key={group.key} title={group.label}>
            <span aria-hidden="true">{group.label.match(/\(([^()]+)\)$/)?.[1] ?? group.label}</span><span className="primary-nav-sr">{group.label}</span>
          </li>)}
        </ul> : <p className="vote-source-note">Elige entre 2 y 4 grupos parlamentarios.</p>}
        {hasSelection && <button className="button comparison-share-button" type="button" onClick={()=>void shareComparison()}>Compartir</button>}
      </div>
      {requested.has(unattributedGroupKey) && <p className="vote-source-note">Se ha omitido «Grupo sin identificar» del enlace: son votos sin adscripción documentada, no un grupo parlamentario. Esos votos siguen incluidos en el recuento total.</p>}
      {copyFeedback?.url === shareUrl && <div className="comparison-share-feedback">
        {!copyFeedback.copied && <label className="field"><span>Enlace directo de la comparación</span><input ref={shareInput} type="url" readOnly value={shareUrl} onFocus={event=>event.currentTarget.select()}/></label>}
        <p className="comparison-copy-feedback" aria-live="polite">{copyFeedback.copied ? 'Enlace copiado. Ya puedes compartirlo.' : 'No se pudo copiar automáticamente. Selecciona y copia el enlace.'}</p>
      </div>}
      <div className="comparison-edit">
        <details ref={picker} className="right-disclosure comparison-control">
          <summary>{summary}</summary>
          <fieldset className="comparison-groups-picker">
            <legend>Elige entre 2 y 4 grupos parlamentarios</legend>
            <div className="comparison-options">
              {options.map(group => <label key={group.key}><input type="checkbox" checked={selectedKeys.includes(group.key)} disabled={selected.length >= maxGroups && !selectedKeys.includes(group.key)} onChange={() => toggle(group.key)} /><span>{group.label}</span></label>)}
            </div>
            <p className="vote-source-note" aria-live="polite">{selected.length} de 4 seleccionados.</p>
            <div className="actions comparison-picker-actions">
              {hasSelection && <button type="button" className="button" onClick={()=>{
                if (picker.current) picker.current.open = false;
                focusResults(heading.current);
              }}>Ver votaciones</button>}
              {selected.length > 0 && <button type="button" className="button" onClick={()=>{
                picker.current?.querySelector('summary')?.focus();
                set('groups','');
              }}>Limpiar selección</button>}
            </div>
          </fieldset>
        </details>
        <details className="right-disclosure comparison-control">
          <summary>Filtros{(topic || year) && <span className="comparison-filter-count">{Number(Boolean(topic))+Number(Boolean(year))}<span className="primary-nav-sr"> activos</span></span>}</summary>
          <div className="comparison-filter-fields filter-grid">
            <label className="field"><span>Tema</span><select aria-label="Tema" value={topic} onChange={event => set('topic',event.target.value)}>
              <option value="">Todos los temas</option>
              {voteTopicEntries.map(([id,label]) => <option value={id} key={id}>{label}</option>)}
            </select></label>
            <FilterSelect name="year" label="Periodo" empty="Desde 2020" options={years} value={year} onChange={value => set('year',value)} />
          </div>
        </details>
        <p className="comparison-active-criteria">{topic ? voteTopics[topic] : 'Todos los temas'} <span aria-hidden="true">·</span> {year || 'Desde 2020'}</p>
      </div>
    </div>
    {!hasSelection ? <EmptyState>Selecciona al menos dos grupos para comparar sus votos.</EmptyState> :
      <section className="comparison-matrix" aria-labelledby="comparison-matrix-heading">
        <div className="comparison-result-head">
          <h2 id="comparison-matrix-heading" ref={heading} tabIndex={-1}>Votaciones, una a una</h2>
          <label className="comparison-disagreements"><input type="checkbox" checked={onlyDisagreements} onChange={event => set('discrepancias', event.target.checked ? '1' : '')} /> Solo discrepancias</label>
        </div>
        <p className="comparison-result-count" role="status">{summaryText}{onlyDisagreements && ' Se muestran solo las discrepancias.'}</p>
        {result.totalCount > result.eligibleCount && <p className="vote-source-note">Se pueden comparar {formatNumber(result.eligibleCount)} de {formatNumber(result.totalCount)} votaciones del catálogo para esta selección. Las demás no tienen recuento completo para todos los grupos elegidos.</p>}
        {missingGroups && <p className="vote-source-note">Sin recuento completo en ninguna votación de este tema y periodo: {missingGroups}.</p>}
        <details className="right-disclosure comparison-overview">
          <summary>Resumen por grupo y metodología</summary>
          <p className="vote-source-note">Las barras usan {formatNumber(result.commonCount)} de {formatNumber(result.eligibleCount)} votaciones comparables. {onlyDisagreements && 'Se incluyen solo discrepancias. '}Cada acto cuenta una vez por grupo. Se comparan los sentidos de voto, no el tamaño del grupo. Solo cuentan los actos con las tres cifras disponibles en todos los grupos elegidos. Un grupo sin votos en estos sentidos no constituye por sí solo una discrepancia.</p>
          {result.coverageByYear.length > 1 && <>
            <h3>Recuentos completos por año</h3>
            <p className="vote-source-note">Años con votaciones en el catálogo, antes de aplicar «Solo discrepancias». Cada año tiene una base distinta: no extrapoles estos resultados al conjunto de la actividad parlamentaria ni uses las cifras para ordenar periodos.</p>
            <dl>{result.coverageByYear.map(period => <div key={period.year}>
              <dt>{period.year}</dt><dd>{formatNumber(period.comparable)} de {formatNumber(period.total)} votaciones del catálogo con recuento completo en todos los grupos.</dd>
            </div>)}</dl>
          </>}
          <p className="vote-source-note">«Sin datos completos» no significa abstención ni ausencia: puede faltar información o el grupo puede no haber existido. «Voto dividido» significa que hubo votos en más de un sentido. Los datos no atribuyen votos a partidos de una coalición. Consulta la ficha para saber qué significaba cada sentido.</p>
          {result.commonCount > 0 && <div className="comparison-summaries">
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
              <p className="vote-source-note">Recuento completo propio: {formatNumber(summary.complete)} de {formatNumber(result.totalCount)} actos del tema y periodo, antes de «Solo discrepancias».</p>
            </article>)}
          </div>}
        </details>
        {result.rows.length === 0 ? <EmptyState>{onlyDisagreements && result.totalCount > 0 ? (result.eligibleCount === 0 ? 'No se puede determinar si hay discrepancias con los datos disponibles. Desactiva el filtro para ver todos los actos.' : 'No hay discrepancias documentadas con recuento completo para esta selección. Desactiva el filtro para ver todos los actos.') : 'No hay votaciones documentadas para el tema y periodo seleccionados.'}</EmptyState> : <>
          <div className="comparison-table-scroll" role="region" aria-label="Tabla comparativa desplazable" tabIndex={0}>
            <table className="comparison-table" aria-label="Votaciones por grupos seleccionados">
              <thead><tr><th scope="col">Votación</th>{selected.map(group => <th scope="col" key={group.key}>{group.label}</th>)}</tr></thead>
              <tbody>{pageRows.map(({ vote, positions }) => <tr key={vote.id}>
                <th scope="row"><a href={withParams(votePath(vote.id), { volver: back })}>{citizenVoteTitle(vote)}</a><time dateTime={vote.date}>{shortDate(vote.date)}</time><span className="comparison-stage">{vote.stage}</span><ComparisonOutcome vote={vote}/></th>
                {positions.map((position,index) => <td key={selected[index]!.key}>
                  <PositionLabel position={position}/>
                  {position.tallies && <details className="comparison-tally"><summary>Ver desglose<span className="primary-nav-sr"> · {selected[index]!.label}</span></summary><PositionNumbers tallies={position.tallies}/></details>}
                </td>)}
              </tr>)}</tbody>
            </table>
          </div>
          <ul className="comparison-mobile-list" role="list" aria-label="Comparación de votaciones">
            {pageRows.map(({ vote, positions }) => <li key={vote.id}>
              <article className="comparison-mobile-card">
                <header>
                  <h3><a href={withParams(votePath(vote.id), { volver: back })}>{citizenVoteTitle(vote)}</a></h3>
                  <p className="comparison-card-meta"><time dateTime={vote.date}>{shortDate(vote.date)}</time><span className="comparison-stage">{vote.stage}</span></p>
                  <ComparisonOutcome vote={vote}/>
                </header>
                <ul className="comparison-mobile-groups" role="list" aria-label={groupTitle}>
                  {positions.map((position,index) => <li key={selected[index]!.key}><h4>{selected[index]!.label}</h4><PositionLabel position={position}/></li>)}
                </ul>
                {positions.some(position=>position.tallies) && <details className="right-disclosure comparison-ballot-details">
                  <summary>Ver desglose</summary>
                  <ul className="comparison-tally-groups" role="list" aria-label="Recuento por grupo">
                    {positions.map((position,index) => <li key={selected[index]!.key}><h4>{selected[index]!.label}</h4>{position.tallies ? <PositionNumbers tallies={position.tallies}/> : <p className="vote-source-note">Sin datos completos</p>}</li>)}
                  </ul>
                </details>}
              </article>
            </li>)}
          </ul>
          {pageCount > 1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de comparación">
            <button type="button" className="button" disabled={currentPage === 1} onClick={() => goToPage(currentPage-1)}>Anterior</button>
            <span>Página {formatNumber(currentPage)} de {formatNumber(pageCount)}</span>
            <button type="button" className="button" disabled={currentPage === pageCount} onClick={() => goToPage(currentPage+1)}>Siguiente</button>
          </div>}
        </>}
      </section>}
  </section>;
}

import { SectionHero } from '../components/SectionHero';
import { lazy,Suspense } from 'react';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
const DocumentaryCoverage=lazy(()=>import('../components/DocumentaryCoverage'));
import { readSearchValue } from '../data/search-criteria';
import { citizenExplanationLevel } from '../data/citizen-vote-summary';
import { VoteCard } from '../components/VoteCard';
import { savedSearchPath,type PersonalLibrary } from '../data/personal-library';
import { legalStatusLabels, voteLegalStatus, type VoteLegalStatus } from '../data/vote-legal-status';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { madridDay, recentVoteCounts } from '../data/recent-votes';
import { TopicDropdown } from '../components/TopicQuickAccess';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { voteTopics, isVoteTopic } from '../../shared/model/vote-topics.ts';
import { EmptyState, FilterSelect } from '../components/Interface';
import { congressGroupDisplayLabel, congressGroupFilterKey } from '../data/congress-groups';
import type { CongressVote } from '../data/congress-votes';
import { options } from '../data/views';
import { matchesVoteSearch, normalizeVoteSearch, voteSearchHints, voteSearchTerms } from '../data/vote-search';
import { voteDecision, voteDecisionLabels } from '../data/vote-decision';
import { formatDate, formatNumber } from '../design-system/format';
import { detailPath, initiativePath, paths, replaceParams, votePath, withParams } from '../navigation/routes';
import { rememberVoteListPosition, takeVoteListPosition } from '../navigation/vote-list-position';

const pageSize = 20;


export function ParliamentPage({ votes, params, related, checkedOn, inventory, catalog, personal, scopeCounts }: {
  votes: readonly CongressVote[]; params: URLSearchParams; related?: { id: string; kind: 'detail' | 'initiative' }; checkedOn?: string; inventory?: ParliamentaryInventory; catalog?: Catalog; personal: PersonalLibrary; scopeCounts?: ScopeCounts;
}) {
  const relatedKind = related?.kind;
  const relatedId = related?.id;
  const resultCount = useRef<HTMLParagraphElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const legalByVote = useMemo(() => new Map(votes.map(vote => [vote.id, voteLegalStatus(vote, inventory, catalog)])), [votes, inventory, catalog]);
  const [filtersExpanded, setFiltersExpanded] = useState<boolean | undefined>(undefined);
  const available = useMemo(() => relatedId ? votes.filter((vote) => relatedKind === 'initiative'
    ? vote.initiativeIds.includes(relatedId) : vote.changes.some((change) => change.id === relatedId)) : votes, [votes, relatedKind, relatedId]);
  const year = readSearchValue(params,'year');
  const requestedTopic = params.get('topic') ?? '';
  const topic = isVoteTopic(requestedTopic) ? requestedTopic : '';
  const legislature = readSearchValue(params,'legislature');
  const group = readSearchValue(params,'group');
  const outcome = readSearchValue(params,'outcome');
  const requestedLegal = params.get('legal') ?? '';
  const legal = Object.hasOwn(legalStatusLabels, requestedLegal) ? requestedLegal as VoteLegalStatus : '';
  const explained = params.get('explained') === 'yes';
  const query = (readSearchValue(params,'q')).slice(0, 180);
  const groupAliases = useMemo(() => new Map(votes.flatMap((vote) =>
    vote.groups.map(({ id, label }) => [id, congressGroupFilterKey(label)] as const))), [votes]);
  const groupKey = groupAliases.get(group) ?? group;
  const { groups, documents } = useMemo(() => {
    const groups = new Map<string, string>();
    const documents = available.map((vote) => {
      const groupEntries = vote.groups.map(({ label }) => {
        const key = congressGroupFilterKey(label);
        if (!groups.has(key)) groups.set(key, congressGroupDisplayLabel(label));
        return key;
      });
      return { vote, groupEntries, searchable: normalizeVoteSearch([citizenVoteTitle(vote), vote.title, vote.subject, vote.dossier,
        vote.explanation?.summary, voteSearchHints(vote),
        ...vote.initiativeIds, ...vote.topics.map(topic => voteTopics[topic]),
        ...vote.changes.flatMap(({ title, lawTitle, legalReference, affectedArticles }) => [title, lawTitle, legalReference, ...affectedArticles])].join(' ')) };
    });
    return { groups, documents };
  }, [available]);
  const set = (key: string, value: string) => replaceParams({
    q: query, year, topic, legislature, group, outcome, legal, explained: explained ? 'yes' : '',
    [key]: value, page: key === 'page' ? value : '',
  });
  const terms = voteSearchTerms(query);
  const textMatches = documents.filter(({ searchable }) => matchesVoteSearch(searchable, terms));
  // Facets reflect every active filter except the topic itself.
  const matching = textMatches.filter(({ vote, groupEntries }) => {
    if (explained && citizenExplanationLevel(vote,inventory?.initiatives??[]) === 'pending') return false;
    if ((year && !vote.date.startsWith(year + '-')) || (legislature && vote.legislature !== legislature) || (outcome && outcome !== voteDecision(vote).outcome)) return false;
    if (legal && !legalByVote.get(vote.id)?.some(item => item.status === legal)) return false;
    return !groupKey || groupEntries.includes(groupKey);
  }).map(({ vote }) => vote);
  const counts = new Map<string, number>();
  for (const vote of matching) for (const id of new Set(vote.topics)) counts.set(id, (counts.get(id) ?? 0) + 1);
  const recent = recentVoteCounts(matching, madridDay());
  const visible = topic ? matching.filter(vote => vote.topics.includes(topic)) : matching;
  const requestedPage = Number(params.get('page') ?? '1');
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, pageCount) : 1;
  const resetPath = related ? (related.kind === 'initiative' ? initiativePath(related.id) : detailPath(related.id)) : paths.parliament;
  const back = withParams(resetPath, { q: query, year, topic, legislature, group, outcome, legal, explained: explained ? 'yes' : '',
    page: page > 1 ? String(page) : '' });
  useEffect(() => {
    // Let App finish setting the new route’s default scroll before restoring this card.
    const frame = requestAnimationFrame(() => {
      const position = takeVoteListPosition(back);
      if (!position || !list.current) return;
      const card = Array.from(list.current.children).find((element) => element.getAttribute('data-vote-list-id') === position.id);
      card?.querySelector<HTMLAnchorElement>('h2 a')?.focus({ preventScroll: true });
      const y = card ? window.scrollY + card.getBoundingClientRect().top - position.offset : position.y;
      window.scrollTo({ top: Math.max(0, y), behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [back]);

  const remember = (event: MouseEvent<HTMLLIElement>, id: string) => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        !(event.target instanceof Element) || !event.target.closest('h2 a')) return;
    rememberVoteListPosition({ path: back, origin: window.location.hash.split('?')[0] ?? '',
      destination: votePath(id), id, y: window.scrollY, offset: event.currentTarget.getBoundingClientRect().top });
  };
  const activeFilters = [
    { key: 'topic', label: topic ? voteTopics[topic] : '' },
    { key: 'outcome', label: outcome ? 'Resultado: ' + (voteDecisionLabels[outcome as keyof typeof voteDecisionLabels] ?? outcome) : '' },
    { key: 'legal', label: legal ? 'Situación jurídica: ' + legalStatusLabels[legal] : '' },
    { key: 'year', label: year ? 'Año: ' + year : '' },
    { key: 'q', label: query ? 'Búsqueda: ' + query : '' },
    { key: 'legislature', label: legislature ? 'Legislatura: ' + legislature : '' },
    { key: 'group', label: groupKey ? 'Grupo: ' + (groups.get(groupKey) ?? groupKey) : '' },
    { key: 'explained', label: explained ? 'Con explicación' : '' },
  ].filter(({ label }) => Boolean(label));
  const filtered = activeFilters.length > 0;
  const removeFilter = (key: string) => {
    set(key, '');
    resultCount.current?.focus({ preventScroll: true });
  };
  const searchPath = savedSearchPath({q:query,year,topic,legislature,group:groupKey,outcome,legal,explained:explained?'yes':''});
  const saved = personal.library.searches.some(item=>item.path===searchPath);
  const searchTitle = [query,topic?voteTopics[topic]:'',year,legislature,groupKey?groups.get(groupKey)??groupKey:'',outcome?voteDecisionLabels[outcome as keyof typeof voteDecisionLabels]??outcome:'',legal?legalStatusLabels[legal]:'',explained?'Con explicación':''].filter(Boolean).join(' · ');
  const goToPage = (next: number) => {
    set('page', String(next));
    resultCount.current?.focus();
  };
  const showResults = () => {
    const target = resultCount.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
  };

  return <section className="shell page content-section section-screen vote-index">
    {related ? <header className="vote-index-header">
      <h1>Votaciones del Congreso</h1>
      <p className="lead vote-tagline">Lo que votan. Lo que te afecta.</p>
      <p className="vote-index-description">Decisiones legislativas relevantes para tus derechos, obligaciones y prestaciones.</p>
      <p className="vote-coverage">Cobertura parcial desde 2020
        {checkedOn && <> · Última consulta automática <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></>}
      </p>
      <a href={paths.parliament}>Ver todas las votaciones</a>
    </header> : <SectionHero title="Votaciones del Congreso" kicker="Democracia y transparencia" art="votes"
      lines={['Lo que votan.', 'Lo que te afecta.']}
      description="Consulta las decisiones sobre tus derechos, obligaciones y prestaciones y cómo vota cada grupo."
      metrics={{label:'Alcance del catálogo',values:[{label:'Votaciones en el catálogo',value:formatNumber(votes.length)},{label:'Desde el año',value:'2020'}]}}
      coverage={<><span>Cobertura parcial desde 2020 · Fuentes oficiales</span>
        {checkedOn && <span>Última consulta automática <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></span>}</>} />}
    {!related&&<Suspense fallback={<div className="vote-coverage-placeholder" aria-hidden="true" />}><DocumentaryCoverage votes={votes} scopeCounts={scopeCounts} checkedOn={checkedOn} legalReviewedOn={catalog?.manifest.reviewedOn} inventoryReviewedOn={inventory?.reviewedOn}/></Suspense>}
    <div className="vote-search" role="search" aria-label="Filtrar votaciones">
      <div className="vote-search-fields">
      <TopicDropdown selected={topic} counts={counts} recent={recent} total={matching.length} onSelect={id => set('topic', id)} />
      {topic && topic!=='pendiente' && <button type="button" className="button follow-topic" aria-pressed={personal.library.topics.includes(topic)} onClick={()=>personal.toggleTopic(topic)}>{personal.library.topics.includes(topic)?'Dejar de seguir este tema':'Seguir este tema'}</button>}
      </div>
      <details className="vote-more-filters" open={filtersExpanded ?? Boolean(query || year || legislature || group || outcome || legal || explained)} onToggle={event => setFiltersExpanded(event.currentTarget.open)}>
        <summary>Más filtros</summary>
        {legislature && <div className="vote-legacy-filter"><p>Esta búsqueda antigua limita las votaciones a la legislatura {legislature}.</p><button className="button" type="button" onClick={() => set('legislature', '')}>Quitar filtro antiguo</button></div>}
        {groupKey && <div className="vote-legacy-filter"><p>Esta búsqueda antigua limita las votaciones al grupo {groups.get(groupKey) ?? groupKey}, con recuento registrado. Puedes consultar los grupos en <a href={paths.compare}>Comparar</a>.</p><button className="button" type="button" onClick={() => set('group', '')}>Quitar criterio de grupo</button></div>}
        {explained && <div className="vote-legacy-filter"><p>Esta búsqueda antigua excluye las votaciones cuya explicación está pendiente de completar.</p><button className="button" type="button" onClick={() => set('explained', '')}>Mostrar todas las fichas</button></div>}
        <div className="filter-grid vote-refine-grid">
          <label className="field vote-filter-query"><span>Asunto o expediente</span><input type="search" name="q" autoComplete="off" placeholder="Alquiler, paro, 37,5 horas…" maxLength={180} value={query} onChange={(event) => set('q', event.target.value)} /></label>
          <FilterSelect name="year" label="Año de votación" empty="Todos" value={year}
            options={options(available.map(({ date }) => date.slice(0, 4))).reverse()} onChange={(value) => set('year', value)} />
          <div className="vote-filter-with-help">
            <label className="field"><span>Resultado</span><select name="outcome" value={outcome} aria-label="Resultado" aria-describedby="vote-outcome-help" onChange={(event) => set('outcome', event.target.value)}>
              <option value="">Todos</option>
              {Object.entries(voteDecisionLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
            <p id="vote-outcome-help" className="vote-topic-help">Una devolución aprobada rechaza el proyecto. Una devolución rechazada permite que siga su tramitación.</p>
          </div>
          <div className="vote-filter-with-help vote-filter-legal">
            <label className="field"><span>Situación jurídica</span><select name="legal" value={legal} aria-label="Situación jurídica" aria-describedby="vote-legal-help" onChange={(event) => set('legal', event.target.value)}>
              <option value="">Todas</option>
              {Object.entries(legalStatusLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
            <p id="vote-legal-help" className="vote-topic-help">Según la última revisión. Si hay varias normas vinculadas, basta con que una coincida.</p>
          </div>
        </div>
      </details>
    </div>
    {visible.length > 0 && <button className="vote-results-jump" type="button" aria-controls="vote-results-count" onClick={showResults}>
      <span>Ver fichas de votación</span>
      <span className="vote-results-jump-arrow" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
          <path d="M12 4v15m-6-6 6 6 6-6" />
        </svg>
      </span>
    </button>}
    {filtered && !related && <div className="personal-save-search"><button type="button" className="button" disabled={saved||personal.library.searches.length>=40} onClick={()=>personal.saveSearch(searchPath,searchTitle)}>{saved?'Búsqueda guardada':'Guardar búsqueda'}</button>{saved&&<a className="text-link" href={paths.following}>Ver búsquedas guardadas</a>}{!saved&&personal.library.searches.length>=40&&<p className="vote-source-note">Límite de 40 búsquedas. Elimina una desde Mi espacio.</p>}</div>}
    {!personal.persistent&&<p className="vote-source-note">Almacenamiento restringido: las selecciones solo duran esta sesión.</p>}
    <div className="vote-list-heading">
      <p ref={resultCount} id="vote-results-count" className="result-count" role="status" tabIndex={-1}>{formatNumber(visible.length)} {visible.length === 1 ? 'votación documentada' : 'votaciones documentadas'}</p>
      {filtered && <a className="text-link" href={resetPath} onClick={() => setFiltersExpanded(undefined)}>Borrar filtros</a>}
    </div>
    {filtered && <section className="vote-active-filters" aria-labelledby="vote-active-filters-heading">
      <h2 id="vote-active-filters-heading">Filtros activos</h2>
      <ul>{activeFilters.map(({ key, label }) => <li key={key}>
        <button type="button" className="vote-filter-chip" aria-label={'Quitar filtro: ' + label} onClick={() => removeFilter(key)}>
          <span>{label}</span><span className="vote-filter-chip-remove" aria-hidden="true">×</span>
        </button>
      </li>)}</ul>
    </section>}
    {visible.length ? <ul className="vote-list" ref={list}>
      {visible.slice((page - 1) * pageSize, page * pageSize).map((vote) => <li key={vote.id} data-vote-list-id={vote.id} onClick={(event) => remember(event, vote.id)}>
        <VoteCard vote={vote} href={withParams(votePath(vote.id), { volver: back === paths.parliament ? '' : back })} legalItems={legalByVote.get(vote.id) ?? []} personal={personal}/>
      </li>)}
    </ul> : <EmptyState>{related && !available.length
      ? 'Este expediente no tiene votaciones del Congreso documentadas en el corte.'
      : terms.length > 0 && !textMatches.length
        ? related ? 'No hay fichas de este expediente que coincidan con la búsqueda.'
          : 'El catálogo aún no tiene fichas que coincidan con esta búsqueda. Prueba otras palabras.'
        : terms.length > 0 && textMatches.length > 0
          ? <>No hay votaciones documentadas con estos filtros. Hay coincidencias si quitas los demás filtros.
            <div className="actions"><a className="button" href={withParams(resetPath, { q: query })}>Quitar filtros y mantener la búsqueda</a></div>
          </>
          : 'No hay votaciones documentadas con estos filtros.'}</EmptyState>}
    {pageCount > 1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de votaciones">
      <button type="button" className="button" disabled={page === 1} onClick={() => goToPage(page - 1)}>Anterior</button>
      <span>Página {formatNumber(page)} de {formatNumber(pageCount)}</span>
      <button type="button" className="button" disabled={page === pageCount} onClick={() => goToPage(page + 1)}>Siguiente</button>
    </div>}
  </section>;
}

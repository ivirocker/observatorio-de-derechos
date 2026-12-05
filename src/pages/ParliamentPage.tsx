import { lazy,Suspense, type ReactNode, type PointerEvent } from 'react';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
const DocumentaryCoverage=lazy(()=>import('../components/DocumentaryCoverage'));
import { readSearchValue } from '../data/search-criteria';
import { citizenExplanationLevel } from '../data/citizen-vote-summary';
import { FavoriteButton } from '../components/PersonalActions';
import { savedSearchPath,type PersonalLibrary } from '../data/personal-library';
import { legalStatusLabels, voteLegalStatus, type VoteLegalStatus } from '../data/vote-legal-status';
import type { Catalog } from '../../shared/model/catalog.ts';
import type { ParliamentaryInventory } from '../../shared/model/parliamentary-inventory.ts';
import { madridDay, recentVoteCounts } from '../data/recent-votes';
import { TopicQuickAccess } from '../components/TopicQuickAccess';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { useMemo, useRef, useState } from 'react';
import { voteTopics, voteTopicEntries, isVoteTopic } from '../../shared/model/vote-topics.ts';
import { EmptyState, FilterSelect } from '../components/Interface';
import { CongressTally, VoteOutcome } from '../components/CongressResult';
import { congressGroupDisplayLabel, congressGroupFilterKey } from '../data/congress-groups';
import type { CongressVote } from '../data/congress-votes';
import { normalized, options } from '../data/views';
import { voteDecision, voteDecisionLabels } from '../data/vote-decision';
import { formatDate, formatNumber, shortDate } from '../design-system/format';
import { detailPath, initiativePath, paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 20;

// A single semantic link remains the keyboard and assistive-technology target.
// The surrounding surface is a pointer shortcut, not a second focusable control.
function VoteCardSurface({ children }: { children: ReactNode }) {
  const gesture = useRef<{ id: number; x: number; y: number; moved: boolean; active: boolean; selectionAtStart: string } | null>(null);
  function track(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (start?.active && start.id === event.pointerId &&
        Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) start.moved = true;
  }
  return <article className="vote-card"
    onPointerDown={event => {
      if (!event.isPrimary) {
        if (gesture.current) gesture.current.moved = true;
        return;
      }
      gesture.current = event.button === 0
        ? { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, active: true, selectionAtStart: window.getSelection()?.toString() ?? '' }
        : null;
    }}
    onPointerMove={track}
    onPointerUp={event => {
      track(event);
      if (gesture.current?.id === event.pointerId) gesture.current.active = false;
    }}
    onPointerCancel={() => { if (gesture.current) { gesture.current.moved = true; gesture.current.active = false; } }}
    onDragStart={() => { if (gesture.current) gesture.current.moved = true; }}
    onClickCapture={event => {
      if (event.detail > 0 && gesture.current?.moved) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}
    onClick={event => {
      if (event.defaultPrevented || event.detail === 0 || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!(event.target instanceof Element) ||
          event.target.closest('a,button,input,select,textarea,summary,label,[role="button"],[contenteditable]')) return;
      const selection = window.getSelection();
      // A previous drag may leave a selection until the next click finishes.
      // Only a new selection made by this gesture prevents opening.
      if (selection?.toString() && selection.toString() !== gesture.current?.selectionAtStart &&
          (event.currentTarget.contains(selection.anchorNode) || event.currentTarget.contains(selection.focusNode))) return;
      event.currentTarget.querySelector<HTMLAnchorElement>('h2 a')?.click();
    }}>{children}</article>;
}

export function ParliamentPage({ votes, params, related, checkedOn, inventory, catalog, personal, scopeCounts }: {
  votes: readonly CongressVote[]; params: URLSearchParams; related?: { id: string; kind: 'detail' | 'initiative' }; checkedOn?: string; inventory?: ParliamentaryInventory; catalog?: Catalog; personal: PersonalLibrary; scopeCounts?: ScopeCounts;
}) {
  const relatedKind = related?.kind;
  const relatedId = related?.id;
  const resultCount = useRef<HTMLParagraphElement>(null);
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
      return { vote, groupEntries, searchable: normalized([citizenVoteTitle(vote), vote.title, vote.subject, vote.dossier,
        ...vote.initiativeIds, ...vote.topics.map(topic => voteTopics[topic]),
        ...vote.changes.flatMap(({ title, lawTitle, legalReference, affectedArticles }) => [title, lawTitle, legalReference, ...affectedArticles])].join(' ')) };
    });
    return { groups, documents };
  }, [available]);
  const set = (key: string, value: string) => replaceParams({
    q: query, year, topic, legislature, group, outcome, legal, explained: explained ? 'yes' : '',
    [key]: value, page: key === 'page' ? value : '',
  });
  const terms = normalized(query).split(' ').filter(Boolean);
  // Facets reflect every active filter except the topic itself.
  const matching = documents.filter(({ vote, groupEntries, searchable }) => {
    if (!terms.every((term) => searchable.includes(term))) return false;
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
  const filtered = Boolean(query || year || topic || legislature || group || outcome || legal || explained);
  const searchPath = savedSearchPath({q:query,year,topic,legislature,group:groupKey,outcome,legal,explained:explained?'yes':''});
  const saved = personal.library.searches.some(item=>item.path===searchPath);
  const searchTitle = [query,topic?voteTopics[topic]:'',year,legislature,groupKey?groups.get(groupKey)??groupKey:'',outcome?voteDecisionLabels[outcome as keyof typeof voteDecisionLabels]??outcome:'',legal?legalStatusLabels[legal]:'',explained?'Con explicación':''].filter(Boolean).join(' · ');
  const goToPage = (next: number) => {
    set('page', String(next));
    resultCount.current?.focus();
  };

  return <section className="shell page content-section vote-index">
    {related ? <header className="vote-index-header">
      <h1>Votaciones del Congreso</h1>
      <p className="lead vote-tagline">Lo que votan. Lo que te afecta.</p>
      <p className="vote-index-description">Decisiones legislativas relevantes para tus derechos, obligaciones y prestaciones.</p>
      <p className="vote-coverage">Cobertura parcial desde 2020
        {checkedOn && <> · Última consulta automática <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></>}
      </p>
      <a href={paths.parliament}>Ver todas las votaciones</a>
    </header> : <header className="vote-index-header vote-home-hero">
      <p className="vote-home-kicker">Democracia y transparencia</p>
      <svg className="vote-home-art" viewBox="0 0 240 156" width="240" height="156" fill="none" aria-hidden="true" focusable="false">
        <g className="vote-home-art-orbits" stroke="currentColor" strokeWidth="1">
          <path d="M37 139a100 100 0 0 1 166 0M14 139a124 124 0 0 1 212 0"/>
          <path d="M120 12v13M17 51l11 8M212 59l11-8"/>
        </g>
        <g className="vote-home-art-building" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <path d="M25 67 120 22l95 45H25ZM40 76h160M47 125h146M36 132h168M25 139h190"/>
          <path d="M55 80v41m8-41v41m27-41v41m8-41v41m44-41v41m8-41v41m27-41v41m8-41v41"/>
          <path d="M108 121V98a12 12 0 0 1 24 0v23M103 54h34M113 47h14"/>
          <circle cx="120" cy="40" r="2" fill="currentColor" stroke="none"/>
        </g>
        <path className="vote-home-art-baseline" d="M12 146h216" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
      </svg>
      <div className="vote-home-copy">
        <p className="vote-tagline"><span>Lo que votan.</span>{' '}<span>Lo que te afecta.</span></p>
        <div className="vote-home-rule" aria-hidden="true"/>
        <h1>Votaciones del Congreso</h1>
        <p className="vote-index-description">Consulta las decisiones sobre tus derechos, obligaciones y prestaciones y cómo vota cada grupo.</p>
      </div>
      <dl className="vote-home-metrics" aria-label="Alcance del catálogo">
        <div><dt>Votaciones en el catálogo</dt><dd>{formatNumber(votes.length)}</dd></div>
        <div><dt>Desde el año</dt><dd>2020</dd></div>
      </dl>
      <p className="vote-coverage vote-home-coverage"><span>Cobertura parcial desde 2020 · Fuentes oficiales</span>
        {checkedOn && <span>Última consulta automática <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></span>}
      </p>
    </header>}
    <div className="vote-search" role="search" aria-label="Filtrar votaciones">
      <TopicQuickAccess selected={topic} counts={counts} recent={recent} onSelect={id => set('topic', id)} />
      {!related&&<Suspense fallback={null}><DocumentaryCoverage votes={votes} scopeCounts={scopeCounts} checkedOn={checkedOn} legalReviewedOn={catalog?.manifest.reviewedOn} inventoryReviewedOn={inventory?.reviewedOn}/></Suspense>}
      <div className="vote-search-fields">
      <label className="field"><span>Tema</span><select name="topic" aria-label="Tema" value={topic} onChange={(event) => set('topic', event.target.value)}>
        <option value="">Todos los temas ({formatNumber(matching.length)})</option>
        {voteTopicEntries.map(([id, label]) => <option key={id} value={id}>{label} ({formatNumber(counts.get(id) ?? 0)}){(recent.get(id) ?? 0) > 0 ? ' · ' + formatNumber(recent.get(id)!) + ' recientes' : ''}</option>)}
      </select></label>
      {topic && topic!=='pendiente' && <button type="button" className="button follow-topic" aria-pressed={personal.library.topics.includes(topic)} onClick={()=>personal.toggleTopic(topic)}>{personal.library.topics.includes(topic)?'Dejar de seguir este tema':'Seguir este tema'}</button>}
      <p className="vote-topic-help">Los recuentos respetan los demás filtros. Una votación puede pertenecer a varios temas.</p>
      </div>
      <details className="vote-more-filters" open={filtersExpanded ?? Boolean(query || year || legislature || group || outcome || legal)} onToggle={event => setFiltersExpanded(event.currentTarget.open)}>
        <summary>Más filtros</summary>
        <div className="filter-grid">
      <label className="field"><span>Asunto o expediente</span><input type="search" name="q" autoComplete="off" placeholder="Jornada laboral, pensiones, vivienda…" maxLength={180} value={query} onChange={(event) => set('q', event.target.value)} /></label>
      <FilterSelect name="year" label="Año de votación" empty="Todos" value={year}
        options={options(available.map(({ date }) => date.slice(0, 4))).reverse()} onChange={(value) => set('year', value)} />
      <FilterSelect name="legislature" label="Legislatura" empty="Todas" value={legislature}
        options={options(available.map((vote) => vote.legislature).filter(Boolean))} onChange={(value) => set('legislature', value)} />
      <label className="field"><span>Grupo parlamentario</span><select name="group" value={groupKey} onChange={(event) => set('group', event.target.value)}>
        <option value="">Todos</option>
        {groupKey && !groups.has(groupKey) && <option value={groupKey}>Grupo sin coincidencias</option>}
        {[...groups].sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <label className="field"><span>Resultado</span><select name="outcome" aria-label="Resultado" value={outcome} onChange={(event) => set('outcome', event.target.value)}>
        <option value="">Todos</option>
        {Object.entries(voteDecisionLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
      <p className="vote-topic-help">Resultado del acto y su consecuencia: una devolución aprobada cuenta como proyecto rechazado; una devolución rechazada no equivale a ley aprobada.</p>
      <label className="field"><span>Situación jurídica</span><select name="legal" aria-label="Situación jurídica" value={legal} onChange={(event) => set('legal', event.target.value)}>
        <option value="">Todas</option>
        {Object.entries(legalStatusLabels).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
        </div>
        <p className="vote-topic-help">Situación jurídica según la última revisión documental. Si hay varias normas vinculadas, basta con que una coincida.</p>
      </details>
      <label className="vote-explained"><input type="checkbox" checked={explained}
        onChange={(event) => set('explained', event.target.checked ? 'yes' : '')} /> Solo fichas con explicación</label>
      <p className="vote-topic-help">Incluye explicaciones documentadas o parcialmente documentadas. Excluye los resúmenes pendientes de completar.</p>
    </div>
    {filtered && !related && <div className="personal-save-search"><button type="button" className="button" disabled={saved||personal.library.searches.length>=40} onClick={()=>personal.saveSearch(searchPath,searchTitle)}>{saved?'Búsqueda guardada':'Guardar búsqueda'}</button>{saved&&<a className="text-link" href={paths.following}>Ver búsquedas guardadas</a>}{!saved&&personal.library.searches.length>=40&&<p className="vote-source-note">Límite de 40 búsquedas. Elimina una desde Mi Observatorio.</p>}</div>}
    {!personal.persistent&&<p className="vote-source-note">Almacenamiento restringido: las selecciones solo duran esta sesión.</p>}
    <div className="vote-list-heading">
      <p ref={resultCount} className="result-count" role="status" tabIndex={-1}>{formatNumber(visible.length)} {visible.length === 1 ? 'votación documentada' : 'votaciones documentadas'}</p>
      {filtered && <a className="text-link" href={resetPath} onClick={() => setFiltersExpanded(undefined)}>Borrar filtros</a>}
    </div>
    {visible.length ? <ul className="vote-list">
      {visible.slice((page - 1) * pageSize, page * pageSize).map((vote) => <li key={vote.id}>
        <VoteCardSurface>
          <div className="card-meta"><span>{vote.stage}</span><div className="card-meta-actions"><time dateTime={vote.date}>{shortDate(vote.date)}</time><FavoriteButton vote={vote} personal={personal} compact/></div></div>
          <p className="vote-card-subject">Tema: {voteTopics[vote.topics[0]]}{vote.topics.length > 1 && <> · {vote.topics.slice(1).map(id => voteTopics[id]).join(' · ')}</>}</p>
          <div className="card-facts">
            <VoteOutcome vote={vote} />
            {vote.groups.length > 0 && <span>{formatNumber(vote.groups.length)} grupos con recuento</span>}
          </div>
          <p className="vote-legal-preview">Situación jurídica: <strong>{[...new Set((legalByVote.get(vote.id) ?? []).map(item => legalStatusLabels[item.status]))].join(' · ') || legalStatusLabels.unknown}</strong>{legalByVote.get(vote.id)?.[0]?.reviewedOn && (legalByVote.get(vote.id)?.length ?? 0) === 1 && <> · revisión <time dateTime={legalByVote.get(vote.id)![0]!.reviewedOn}>{shortDate(legalByVote.get(vote.id)![0]!.reviewedOn!)}</time></>}</p>
          <h2><a href={withParams(votePath(vote.id), { volver: back === paths.parliament ? '' : back })}>{citizenVoteTitle(vote)}</a></h2>
          {'register' in vote.record && vote.record.register.subsection.length > 0 && <p className="vote-card-subject">{vote.record.register.subsection.join(' · ')}</p>}
          {'register' in vote.record && vote.record.register.byAssent === 'yes' && Object.values(vote.tallies).every((count) => !count)
            ? <p className="vote-source-note">Por asentimiento</p> : <CongressTally tallies={vote.tallies} />}
        </VoteCardSurface>
      </li>)}
    </ul> : <EmptyState>{related && !available.length
      ? 'Este expediente no tiene votaciones del Congreso documentadas en el corte.'
      : 'No hay votaciones documentadas con estos filtros.'}</EmptyState>}
    {pageCount > 1 && <div className="actions vote-pagination" role="group" aria-label="Páginas de votaciones">
      <button type="button" className="button" disabled={page === 1} onClick={() => goToPage(page - 1)}>Anterior</button>
      <span>Página {formatNumber(page)} de {formatNumber(pageCount)}</span>
      <button type="button" className="button" disabled={page === pageCount} onClick={() => goToPage(page + 1)}>Siguiente</button>
    </div>}
  </section>;
}

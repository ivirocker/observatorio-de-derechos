import { lazy,Suspense } from 'react';
import type { ScopeCounts } from '../../shared/data/congress-scope.ts';
const DocumentaryCoverage=lazy(()=>import('../components/DocumentaryCoverage'));
import { readSearchValue } from '../data/search-criteria';
import { citizenExplanationLevel } from '../data/citizen-vote-summary';
import { FavoriteButton } from '../components/PersonalActions';
import { savedSearchPath,type PersonalLibrary } from '../data/personal-library';
import type { CongressRegisterVote } from '../../shared/data/congress-register.ts';
import { useDocumentedNews } from '../data/use-documented-news';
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
import { normalized, options, voteOutcomes } from '../data/views';
import { formatDate, formatNumber, shortDate } from '../design-system/format';
import { detailPath, initiativePath, paths, replaceParams, votePath, withParams } from '../navigation/routes';

const pageSize = 20;

export function ParliamentPage({ votes, params, related, checkedOn, inventory, catalog, register, personal, scopeCounts }: {
  votes: readonly CongressVote[]; params: URLSearchParams; related?: { id: string; kind: 'detail' | 'initiative' }; checkedOn?: string; inventory?: ParliamentaryInventory; catalog?: Catalog; register?: readonly CongressRegisterVote[]; personal: PersonalLibrary; scopeCounts?: ScopeCounts;
}) {
  const relatedKind = related?.kind;
  const relatedId = related?.id;
  const resultCount = useRef<HTMLParagraphElement>(null);
  const news = useDocumentedNews({votes,register,catalog,inventory,today:madridDay(),days:7});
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
        ...vote.changes.flatMap(({ title, legalReference }) => [title, legalReference])].join(' ')) };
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
    if ((year && !vote.date.startsWith(year + '-')) || (legislature && vote.legislature !== legislature) || (outcome && outcome !== vote.outcome)) return false;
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
  const searchTitle = [query,topic?voteTopics[topic]:'',year,legislature,groupKey?groups.get(groupKey)??groupKey:'',outcome?voteOutcomes[outcome as keyof typeof voteOutcomes]??outcome:'',legal?legalStatusLabels[legal]:'',explained?'Con explicación':''].filter(Boolean).join(' · ');
  const goToPage = (next: number) => {
    set('page', String(next));
    resultCount.current?.focus();
  };

  return <section className="shell page content-section vote-index">
    <header className="vote-index-header">
      <h1>Votaciones del Congreso</h1>
      <p className="lead vote-tagline">Lo que votan. Lo que te afecta.</p>
      <p className="vote-index-description">Decisiones legislativas relevantes para tus derechos, obligaciones y prestaciones.</p>
      <p className="vote-coverage">Cobertura parcial desde 2020
        {checkedOn && <> · Última consulta automática <time dateTime={checkedOn}>{formatDate(checkedOn)}</time></>}
      </p>
      {related && <a href={paths.parliament}>Ver todas las votaciones</a>}
    </header>
    {!related&&<Suspense fallback={null}><DocumentaryCoverage votes={votes} scopeCounts={scopeCounts} checkedOn={checkedOn} legalReviewedOn={catalog?.manifest.reviewedOn} inventoryReviewedOn={inventory?.reviewedOn}/></Suspense>}
    <div className="comparison-entry"><a className="button comparison-entry-link" href={withParams(paths.compare, { topic, year })}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M4 20V4m0 16h16M8 16v-5m5 5V7m5 9V3"/></svg>Cómo vota cada partido</a><a className="button comparison-entry-link" href={paths.news}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>Noticias y novedades<span className="news-entry-count" aria-label={news.state === 'loading' ? 'Consultando novedades de los últimos 7 días' : formatNumber(news.week.length)+' novedades documentadas en los últimos 7 días'+(news.partial?', recuento parcial':'')}>{news.state==='loading'?'…':formatNumber(news.week.length)}{news.partial&&news.state!=='loading'?'*':''}</span></a><a className="button comparison-entry-link" href={paths.following}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true"><path d="M6 4h12v17l-6-4-6 4z"/></svg>Mi Observatorio</a></div>
    {news.partial && news.state!=='loading' && <p className="vote-topic-help">* Recuento semanal parcial: alguna fuente o el historial no está disponible.</p>}
    <div className="vote-search" role="search" aria-label="Filtrar votaciones">
      <TopicQuickAccess selected={topic} counts={counts} recent={recent} onSelect={id => set('topic', id)} />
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
      <label className="field"><span>Resultado</span><select name="outcome" value={outcome} onChange={(event) => set('outcome', event.target.value)}>
        <option value="">Todos</option>
        {Object.entries(voteOutcomes).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select></label>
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
        <article className="vote-card">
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
        </article>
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

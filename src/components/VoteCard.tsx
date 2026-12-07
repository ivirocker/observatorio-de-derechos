import { useRef, type ReactNode, type PointerEvent } from 'react';
import { FavoriteButton } from './PersonalActions';
import { CongressTally, VoteOutcome } from './CongressResult';
import { DetailSourceLink } from './VoteDetailVisual';
import { voteTopics } from '../../shared/model/vote-topics.ts';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { legalStatusDisplayLabel, legalStatusLabels, type LegalStatusItem } from '../data/vote-legal-status';
import type { CongressVote } from '../data/congress-votes';
import type { PersonalLibrary } from '../data/personal-library';
import { newsTypes, type NewsItem } from '../data/news';
import { formatNumber, shortDate } from '../design-system/format';
import { readableSourceUrls, sourceLabel } from '../data/readable-sources';
import { compactNewsCopy, newsCitizenSummary } from '../data/news-citizen-summary';
import { citizenVoteSummary } from '../data/citizen-vote-summary';
import { voteDecision } from '../data/vote-decision';
import { voteEffectPreview } from '../data/vote-effect-preview';
import type { ParliamentaryInitiative } from '../../shared/model/parliamentary-inventory.ts';

// A single semantic link remains the keyboard and assistive-technology target.
// The surrounding surface is a pointer shortcut, not a second focusable control.
export function VoteCardSurface({ children }: { children: ReactNode }) {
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
      if (!(event.target instanceof Element)) return;
      const control = event.target.closest('a,button,input,select,textarea,summary,details,label,[role="button"],[contenteditable]');
      // Only controls inside the card take precedence, not an outer disclosure that groups cards.
      if (control && event.currentTarget.contains(control)) return;
      const selection = window.getSelection();
      // A previous drag may leave a selection until the next click finishes.
      // Only a new selection made by this gesture prevents opening.
      if (selection?.toString() && selection.toString() !== gesture.current?.selectionAtStart &&
          (event.currentTarget.contains(selection.anchorNode) || event.currentTarget.contains(selection.focusNode))) return;
      event.currentTarget.querySelector<HTMLAnchorElement>('h2 a')?.click();
    }}>{children}</article>;
}

export function NewsCardSources({ item, contextSources = [] }: { item: NewsItem; contextSources?: readonly string[] }) {
  const sources = readableSourceUrls(item.sources).filter(url => !/(^|\.)senado\.es$/i.test(new URL(url).hostname));
  const context = readableSourceUrls(contextSources).filter(url => !/(^|\.)senado\.es$/i.test(new URL(url).hostname) && !sources.includes(url));
  const links = (urls: string[]) => <ul className="news-source-list">{urls.map(url => <li key={url}><DetailSourceLink url={url}>{sourceLabel(url)}</DetailSourceLink></li>)}</ul>;
  return sources.length || context.length ? <details className="right-disclosure news-card-sources">
    <summary>Fuentes oficiales</summary>
    {sources.length ? <>{context.length > 0 && <p className="news-source-group">Fuentes del hecho</p>}{links(sources)}</> : <p className="vote-source-note">Fuente legible del hecho pendiente de incorporar.</p>}
    {context.length > 0 && <><p className="news-source-group">Documentación del contexto</p>{links(context)}</>}
  </details> : <p className="vote-source-note">Fuente legible pendiente de incorporar.</p>;
}

type NewsSummary = ReturnType<typeof newsCitizenSummary>;

function CardDate({ date }: { date: string }) {
  return <time dateTime={date}>{shortDate(date)}</time>;
}

function CardTopic({ vote }: { vote: CongressVote }) {
  if (!vote.topics.length) return null;
  return <p className="vote-card-subject card-topics">{vote.topics.map(id => voteTopics[id]).join(' · ')}</p>;
}

function CardTitle({ title, href, action }: { title: string; href: string; action: ReactNode }) {
  return <div className="card-title-row"><h2><a href={href}>{title}</a></h2>{action}</div>;
}

function NewsDescription({ item, content }: { item: NewsItem; content: NewsSummary }) {
  return <p className="news-card-description"><strong>{item.kind === 'vote' ? 'Qué se proponía' : 'Qué ha ocurrido'}:</strong> {content.what}</p>;
}

export function NewsCardContent({item, vote, initiatives = [], summary, showDescription = true, showConsequence = true}: {
  item: NewsItem; vote?: CongressVote; initiatives?: readonly ParliamentaryInitiative[]; summary?: NewsSummary; showDescription?: boolean; showConsequence?: boolean;
}) {
  const content = summary ?? newsCitizenSummary(item, vote ? citizenVoteSummary(vote, initiatives) : undefined);
  const contextSources = [...content.sources, ...(item.kind === 'vote' ? vote?.sourceUrls ?? [] : [])];
  return <>
    <div className="news-citizen-content">
      {showDescription && <NewsDescription item={item} content={content}/>}
      {content.contextTitle && content.contextTitle !== item.title && <p className="news-context-title">Medida de referencia: {content.contextTitle}</p>}
      {content.affected && <p className="news-affected"><strong>{content.affected.label}:</strong> {content.affected.text}</p>}
      {showConsequence && content.consequence && <p className="news-consequence"><strong>{content.consequence.label}:</strong> {content.consequence.text}</p>}
      {content.reviewedOn && <p className="vote-source-note">Contexto revisado el <time dateTime={content.reviewedOn}>{shortDate(content.reviewedOn)}</time>.</p>}
      {content.notes.length > 0 && <div className="news-context-notes">{content.notes.map(note => <p key={note}>{note}</p>)}</div>}
      {content.verification && <p className="news-verification" data-level={content.verification}><strong>{content.verification==='documented'?'Explicación documentada':content.verification==='partial'?'Explicación parcialmente documentada':'Explicación pendiente de revisión'}</strong>{content.verification!=='documented'&&' · Puede faltar información sobre el alcance o los efectos.'}</p>}
      {item.kind!=='vote'&&<p className="vote-source-note">{readableSourceUrls(item.sources).length?'Hecho con fuente documental legible.':'Fuente legible del hecho pendiente.'}{item.kind==='legal'?' No equivale a una revisión completa de los efectos jurídicos.':''}</p>}
    </div>
    <NewsCardSources item={item} contextSources={contextSources}/>
  </>;
}

export function StandaloneNewsCard({ item }: { item: NewsItem }) {
  const content = newsCitizenSummary(item);
  return <article className="vote-card news-card-static">
    <div className="card-title-row"><h3>{item.title}</h3></div>
    <div className="card-lead"><NewsDescription item={item} content={content}/></div>
    <div className="card-meta"><span className="news-kind">{item.milestone ?? newsTypes[item.kind]}</span><CardDate date={item.date}/></div>
    <NewsCardContent item={item} summary={content} showDescription={false}/>
  </article>;
}

// News events keep their own title/date; outcome and tally describe the linked vote, not the event.
export function VoteCard({ vote, href, legalItems, personal, news, newNewsEntry, seenNewsEntry, compactNews, initiatives = [] }: {
  vote: CongressVote; href: string; legalItems: readonly LegalStatusItem[]; personal: PersonalLibrary; news?: NewsItem; newNewsEntry?: boolean; seenNewsEntry?: boolean; compactNews?: boolean; initiatives?: readonly ParliamentaryInitiative[];
}) {
  const reviewedOn = legalItems.length === 1 ? legalItems[0]?.reviewedOn : undefined;
  const summary = citizenVoteSummary(vote, initiatives);
  const decision = voteDecision(vote);
  const continues = decision.outcome === 'continues';
  const isVoteEvent = !news || news.kind === 'vote';
  const content = news ? newsCitizenSummary(news, summary) : undefined;
  const brief = compactNews && news ? compactNewsCopy(news,[vote.identity??vote.id,vote.id,...vote.aliases],citizenVoteTitle(vote),summary.outcome) : undefined;
  const legal = [...new Set(legalItems.map(legalStatusDisplayLabel))].join(' · ') || legalStatusLabels.unknown;
  const effect = isVoteEvent ? voteEffectPreview(vote,legalItems) : undefined;
  return <VoteCardSurface>
    <CardTitle title={brief?.title ?? news?.title ?? citizenVoteTitle(vote)} href={href} action={<FavoriteButton vote={vote} personal={personal} compact/>}/>
    <div className="card-lead">
      {brief ? <p className="news-card-description">{brief.description}</p> : isVoteEvent ? <p>{summary.outcome}</p> : news && content && <NewsDescription item={news} content={content}/>}
    </div>
    {effect && !brief && <p className="vote-source-note vote-effect-preview" data-vote-effect><strong>Efecto documentado:</strong> {effect}</p>}
    {isVoteEvent && <div className="card-facts"><VoteOutcome vote={vote} showFormalLabel={!continues}/>
      {!news && vote.groups.length > 0 && <span>{formatNumber(vote.groups.length)} grupos con recuento</span>}
    </div>}
    <div className="card-meta">
      {news ? <span className="news-kind">{news.id.startsWith('unread:') ? 'Ficha del archivo · fecha de votación' : news.milestone ?? newsTypes[news.kind]}</span> : <span>{vote.stage}</span>}
      <CardDate date={news?.date ?? vote.date}/>
      {seenNewsEntry ? <span className="news-seen-entry" title="Ficha abierta o marcada como consultada en este navegador.">Ya vista</span> :
        newNewsEntry && <span className="news-new-entry" title="Ficha incorporada al catálogo disponible desde tu referencia local, aún sin consultar.">Nueva</span>}
    </div>
    {!brief && <CardTopic vote={vote}/>}
    {brief && news?.kind==='historical' && <p className="vote-card-subject news-related-vote">Votación original: <CardDate date={vote.date}/></p>}
    {brief && news ? <NewsCardSources item={news}/> : news && content ? <NewsCardContent item={news} vote={vote} summary={content} showDescription={isVoteEvent}
      showConsequence={!isVoteEvent || (effect !== content.consequence?.text && !legalItems.some(item => item.effectSummary === effect))}/>
      : 'register' in vote.record && vote.record.register.subsection.length > 0 && <p className="vote-card-subject">{vote.record.register.subsection.join(' · ')}</p>}
    {!brief && (isVoteEvent ? <>
      <p className="vote-legal-preview">{news ? 'Estado de la medida' : 'Situación jurídica'}: <strong>{legal}</strong>{reviewedOn && <> · revisión <CardDate date={reviewedOn}/></>}</p>
      {'register' in vote.record && vote.record.register.byAssent === 'yes' && Object.values(vote.tallies).every(count => !count)
        ? <p className="vote-source-note">Por asentimiento</p> : <CongressTally tallies={vote.tallies} context={decision.formalLabel ? 'Sobre devolver el proyecto' : undefined}/>}
    </> : <p className="vote-card-subject news-related-vote">Votación relacionada: <CardDate date={vote.date}/> · {vote.stage}</p>)}
    {news && <span className="news-card-cta" aria-hidden="true">Ver ficha completa <span>›</span></span>}
  </VoteCardSurface>;
}

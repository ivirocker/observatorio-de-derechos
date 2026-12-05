import { useRef, type ReactNode, type PointerEvent } from 'react';
import { FavoriteButton } from './PersonalActions';
import { CongressTally, VoteOutcome } from './CongressResult';
import { DetailSourceLink } from './VoteDetailVisual';
import { voteTopics } from '../../shared/model/vote-topics.ts';
import { citizenVoteTitle } from '../data/citizen-vote-title';
import { legalStatusLabels, type LegalStatusItem } from '../data/vote-legal-status';
import type { CongressVote } from '../data/congress-votes';
import type { PersonalLibrary } from '../data/personal-library';
import { newsTypes, type NewsItem } from '../data/news';
import { formatNumber, shortDate } from '../design-system/format';
import { sourceLabel } from '../data/readable-sources';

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
      if (!(event.target instanceof Element) ||
          event.target.closest('a,button,input,select,textarea,summary,details,label,[role="button"],[contenteditable]')) return;
      const selection = window.getSelection();
      // A previous drag may leave a selection until the next click finishes.
      // Only a new selection made by this gesture prevents opening.
      if (selection?.toString() && selection.toString() !== gesture.current?.selectionAtStart &&
          (event.currentTarget.contains(selection.anchorNode) || event.currentTarget.contains(selection.focusNode))) return;
      event.currentTarget.querySelector<HTMLAnchorElement>('h2 a')?.click();
    }}>{children}</article>;
}

export function NewsCardSources({ item }: { item: NewsItem }) {
  return item.sources.length > 0 ? <details className="right-disclosure news-card-sources">
    <summary>Fuentes oficiales</summary>
    <ul className="news-source-list">{item.sources.map((url, index) => <li key={url}><DetailSourceLink url={url}>{sourceLabel(url)} · {index + 1}</DetailSourceLink></li>)}</ul>
  </details> : null;
}

// News events keep their own title/date; outcome and tally describe the linked vote, not the event.
export function VoteCard({ vote, href, legalItems, personal, news }: {
  vote: CongressVote; href: string; legalItems: readonly LegalStatusItem[]; personal: PersonalLibrary; news?: NewsItem;
}) {
  const reviewedOn = legalItems.length === 1 ? legalItems[0]?.reviewedOn : undefined;
  if (news) return <VoteCardSurface>
    <div className="card-meta"><span className="news-kind">{newsTypes[news.kind]}</span><div className="card-meta-actions"><time dateTime={news.date}>{shortDate(news.date)}</time><FavoriteButton vote={vote} personal={personal} compact/></div></div>
    <h2><a href={href}>{news.title}</a></h2>
    <p className="vote-card-subject">{vote.topics.map(id => voteTopics[id]).join(' · ')}</p>
    {news.kind === 'vote' && <div className="card-facts"><VoteOutcome vote={vote}/></div>}
    <p className="news-card-description">{news.description}</p>
    {news.kind === 'vote' ? <>
      <p className="vote-legal-preview">Estado de la medida: <strong>{[...new Set(legalItems.map(item => legalStatusLabels[item.status]))].join(' · ') || legalStatusLabels.unknown}</strong>{reviewedOn && <> · revisión <time dateTime={reviewedOn}>{shortDate(reviewedOn)}</time></>}</p>
      {'register' in vote.record && vote.record.register.byAssent === 'yes' && Object.values(vote.tallies).every(count => !count)
        ? <p className="vote-source-note">Por asentimiento</p> : <CongressTally tallies={vote.tallies}/>}
    </> : <p className="vote-card-subject news-related-vote">Votación relacionada: <time dateTime={vote.date}>{shortDate(vote.date)}</time> · {vote.stage}</p>}
    <NewsCardSources item={news}/>
    <span className="news-card-cta" aria-hidden="true">Ver ficha completa <span>›</span></span>
  </VoteCardSurface>;
  return <VoteCardSurface>
    <div className="card-meta"><span>{vote.stage}</span><div className="card-meta-actions"><time dateTime={vote.date}>{shortDate(vote.date)}</time><FavoriteButton vote={vote} personal={personal} compact/></div></div>
    <p className="vote-card-subject">Tema: {vote.topics.map(id => voteTopics[id]).join(' · ')}</p>
    <div className="card-facts">
      <VoteOutcome vote={vote} />
      {vote.groups.length > 0 && <span>{formatNumber(vote.groups.length)} grupos con recuento</span>}
    </div>
    <p className="vote-legal-preview">Situación jurídica: <strong>{[...new Set(legalItems.map(item => legalStatusLabels[item.status]))].join(' · ') || legalStatusLabels.unknown}</strong>{reviewedOn && <> · revisión <time dateTime={reviewedOn}>{shortDate(reviewedOn)}</time></>}</p>
    <h2><a href={href}>{citizenVoteTitle(vote)}</a></h2>
    {'register' in vote.record && vote.record.register.subsection.length > 0 && <p className="vote-card-subject">{vote.record.register.subsection.join(' · ')}</p>}
    {'register' in vote.record && vote.record.register.byAssent === 'yes' && Object.values(vote.tallies).every(count => !count)
      ? <p className="vote-source-note">Por asentimiento</p> : <CongressTally tallies={vote.tallies} />}
  </VoteCardSurface>;
}

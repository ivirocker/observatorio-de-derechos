import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { isVoteTopic } from '../../shared/model/vote-topics.ts';
import type { NewsInput } from './NavigationNewsCount';
import { readSearchValue } from '../data/search-criteria';
import { pageParams, parseRoute, paths, withParams, type Route } from '../navigation/routes';

type Section = 'votes' | 'compare' | 'news' | 'following';
const NavigationNewsCount = lazy(() => import('./NavigationNewsCount'));

const sections = [
  { id: 'votes', label: 'Votaciones', name: 'Votaciones' },
  { id: 'news', label: 'Novedades', name: 'Novedades: noticias y novedades' },
  { id: 'compare', label: 'Comparar', name: 'Comparar: cómo vota cada partido' },
  { id: 'following', label: 'Mi espacio', name: 'Mi espacio: Mi Observatorio' },
] as const;

function isList(page: Route['page']) {
  return page === 'home' || page === 'parliament' || page === 'catalog';
}

function sectionOf(page: Route['page']): Section | undefined {
  if (isList(page) || page === 'detail' || page === 'initiative' || page === 'vote') return 'votes';
  if (page === 'compare' || page === 'news' || page === 'following') return page;
  if (page === 'feedback') return 'following';
  return undefined;
}

function NavigationIcon({ section }: { section: Section }) {
  return <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {section === 'votes' && <><path d="M3 9 12 3l9 6H3ZM4 21h16M6 18h12M7 10v7m5-7v7m5-7v7"/></>}
    {section === 'compare' && <><path d="M4 20h16"/><rect x="5" y="12" width="3" height="5" rx=".8"/><rect x="10.5" y="5" width="3" height="12" rx=".8"/><rect x="16" y="9" width="3" height="8" rx=".8"/></>}
    {section === 'news' && <><rect x="6" y="3" width="14" height="18" rx="2"/><path d="M6 7H4v12a2 2 0 0 0 2 2M9 7h8m-8 4h8m-8 4h5"/></>}
    {section === 'following' && <path d="M6 4h12v17l-6-4-6 4z"/>}
  </svg>;
}


export function PrimaryNavigation({ route, hash, params, newsInput }: {
  route: Route; hash: string; params: URLSearchParams; newsInput?: NewsInput;
}) {
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = navigation.current;
    if (!element) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--primary-nav-height', element.getBoundingClientRect().height + 'px');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--primary-nav-height');
    };
  }, []);
  const listPage = isList(route.page);
  const [lastList, setLastList] = useState('');
  const [lastNews, setLastNews] = useState('');
  useEffect(()=>{if(route.page==='news')setLastNews(hash||paths.news);},[route.page,hash]);
  useEffect(() => {
    if (listPage) setLastList(hash || paths.home);
  }, [listPage, hash]);

  const requestedBack = route.page === 'vote' ? params.get('volver') ?? '' : '';
  const backRoute = requestedBack.startsWith('#/') ? parseRoute(requestedBack.split('?')[0] ?? '') : undefined;
  const backSection = backRoute && sectionOf(backRoute.page);
  const validBack = backRoute && (isList(backRoute.page) || ['detail', 'initiative', 'compare', 'news', 'following'].includes(backRoute.page)) ? requestedBack : '';
  const active = validBack && backSection ? backSection : sectionOf(route.page);
  const listContext = listPage || route.page === 'detail' || route.page === 'initiative';
  const sourceParams = listContext || route.page === 'compare' ? params : validBack && backSection === 'votes' ? pageParams(validBack) : pageParams(lastList);
  const requestedTopic = sourceParams.get('topic') ?? '';
  const topic = isVoteTopic(requestedTopic) ? requestedTopic : '';
  const year = readSearchValue(sourceParams, 'year');
  const listHref = listPage ? hash || paths.home : validBack && backSection === 'votes' ? validBack :
    route.page === 'vote' && !validBack ? paths.parliament : lastList || withParams(paths.parliament, { topic, year });
  const targets: Record<Section, string> = {
    votes: listHref,
    compare: route.page === 'compare' ? hash : validBack && backSection === 'compare' ? validBack : withParams(paths.compare, { topic, year }),
    news: route.page === 'news' ? hash : validBack && backSection === 'news' ? validBack : lastNews || paths.news,
    following: route.page === 'following' ? hash : validBack && backSection === 'following' ? validBack : paths.following,
  };

  return <nav ref={navigation} className="primary-nav" aria-label="Navegación principal">
    <div className="primary-nav-grid">
      {sections.map(({ id, label, name }) => <a key={id} href={targets[id]} className="primary-nav-link"
        aria-label={name}
        aria-current={active === id ? (listPage || route.page === id ? 'page' : 'location') : undefined}
        aria-describedby={id === 'news' && newsInput ? 'primary-news-description' : undefined}>
        <span className="primary-nav-icon"><NavigationIcon section={id}/>{id === 'news' && newsInput && <Suspense fallback={<span id="primary-news-description" className="primary-nav-sr">Consultando novedades de los últimos 7 días</span>}><NavigationNewsCount input={newsInput}/></Suspense>}</span>
        <span className="primary-nav-label">{label}</span>
      </a>)}
    </div>
  </nav>;
}

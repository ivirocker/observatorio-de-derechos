export const paths = {
  home: '#/',
  dashboard: '#/panorama',
  catalog: '#/cambios',
  timeline: '#/cronologia',
  compare: '#/comparador',
  parliament: '#/parlamento',
  news: '#/novedades',
  about: '#/acerca',
  methodology: '#/metodologia',
  sources: '#/fuentes',
  radar: '#/radar',
  following: '#/seguimiento',
  feedback: '#/avisos',
} as const;

type PrimaryPage = keyof typeof paths;
export type Route = { page: PrimaryPage | 'missing' } | { page: 'detail' | 'initiative' | 'vote'; id: string };

export const initiativePath = (id: string) => '#/iniciativas/' + encodeURIComponent(id);
export const votePath = (id: string) => paths.parliament + '/votaciones/' + encodeURIComponent(id);

export function detailPath(id: string): string {
  return paths.catalog + '/' + encodeURIComponent(id);
}

export function parseRoute(pathname: string): Route {
  if (pathname === '') return { page: 'home' };
  const page = (Object.keys(paths) as PrimaryPage[]).find((key) => paths[key] === pathname);
  if (page) return { page };
  const match = /^#\/cambios\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pathname);
  if (match?.[1]) return { page: 'detail', id: match[1] };
  const initiative = /^#\/iniciativas\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pathname);
  if (initiative?.[1]) return { page: 'initiative', id: initiative[1] };
  const vote = /^#\/parlamento\/votaciones\/([^/]+)$/.exec(pathname);
  if (vote?.[1]) {
    try { return { page: 'vote', id: decodeURIComponent(vote[1]) }; }
    catch { return { page: 'missing' }; }
  }
  return { page: 'missing' };
}

export function pageParams(hash: string) {
  return new URLSearchParams(hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '');
}

export function withParams(path: string, values: Record<string, string>) {
  const params = new URLSearchParams(Object.entries(values).filter(([, value]) => value !== ''));
  return params.size ? path + '?' + params.toString() : path;
}

export function replaceParams(values: Record<string, string>) {
  const path = location.hash.split('?')[0] || paths.home;
  const target = withParams(path, values);
  if (target === location.hash) return;
  history.replaceState(history.state, '', target);
  window.dispatchEvent(new Event('hashchange'));
}

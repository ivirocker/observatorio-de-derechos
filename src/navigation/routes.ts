export const paths = {
  home: '#/',
  dashboard: '#/panorama',
  catalog: '#/cambios',
  timeline: '#/cronologia',
  compare: '#/comparador',
  parliament: '#/parlamento',
  news: '#/novedades',
  methodology: '#/metodologia',
  sources: '#/fuentes',
  radar: '#/radar',
  assistant: '#/asistente',
  following: '#/seguimiento',
  feedback: '#/avisos',
} as const;

type PrimaryPage = keyof typeof paths;
export type Route = { page: PrimaryPage | 'missing' } | { page: 'detail'; id: string };

export function detailPath(id: string): string {
  return paths.catalog + '/' + encodeURIComponent(id);
}

export function parseRoute(pathname: string): Route {
  if (pathname === '') return { page: 'home' };
  const page = (Object.keys(paths) as PrimaryPage[]).find((key) => paths[key] === pathname);
  if (page) return { page };
  const match = /^#\/cambios\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(pathname);
  return match?.[1] ? { page: 'detail', id: match[1] } : { page: 'missing' };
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

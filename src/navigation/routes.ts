export type Route =
  | { page: 'home' | 'catalog' | 'methodology' | 'missing' }
  | { page: 'detail'; id: string };

export const paths = {
  home: '#/',
  catalog: '#/cambios',
  methodology: '#/metodologia',
};

export function detailPath(id: string): string {
  return paths.catalog + '/' + encodeURIComponent(id);
}

export function parseRoute(hash: string): Route {
  if (hash === '' || hash === paths.home) return { page: 'home' };
  if (hash === paths.catalog) return { page: 'catalog' };
  if (hash === paths.methodology) return { page: 'methodology' };

  const match = /^#\/cambios\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(hash);
  return match?.[1] ? { page: 'detail', id: match[1] } : { page: 'missing' };
}

import { loadEnv } from 'vite';

export const projectBase = '/observatorio-de-derechos/';
export const pagesSite = new URL(projectBase, 'https://ivirocker.github.io').href;

export function siteBase(mode: string): string {
  const env = loadEnv(mode, process.cwd(), 'OBSERVATORIO_');
  const base = env.OBSERVATORIO_BASE_PATH || (mode === 'pages' ? projectBase : '/');
  if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base)) {
    throw new Error('OBSERVATORIO_BASE_PATH debe ser una ruta absoluta con barra inicial y final.');
  }
  return base;
}

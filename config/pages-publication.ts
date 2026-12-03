import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { pagesSite, projectBase } from './site-base.ts';

export function pagesPublication(mode: string, base: string): Plugin {
  const canonical = mode === 'pages' && base === projectBase ? pagesSite : null;
  return {
    name: 'observatorio-pages-publication',
    transformIndexHtml() {
      return canonical ? [
        { tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' },
        { tag: 'meta', attrs: { property: 'og:url', content: canonical }, injectTo: 'head' },
      ] : [];
    },
    generateBundle() {
      const template = readFileSync(new URL('./pages-404.html', import.meta.url), 'utf8');
      this.emitFile({ type: 'asset', fileName: '404.html', source: template.replaceAll('%SITE_BASE%', base) });
      if (canonical) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          '  <url><loc>' + canonical + '</loc></url>\n</urlset>\n' });
      }
    },
  };
}

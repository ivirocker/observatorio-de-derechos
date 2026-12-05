import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { siteName } from './site-identity.ts';
import { pagesSite, projectBase } from './site-base.ts';

const commonPolicy = "default-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self'";
export const appContentPolicy = commonPolicy + "; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; worker-src 'self'; manifest-src 'self'";

export function pagesPublication(mode: string, base: string): Plugin {
  const canonical = mode === 'pages' && base === projectBase ? pagesSite : null;
  return {
    name: 'observatorio-pages-publication',
    transformIndexHtml: {
      order: 'post',
      handler(_html, { server }) {
        if (server) return [];
        return [
          { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: appContentPolicy }, injectTo: 'head-prepend' },
          ...(canonical ? [
            { tag: 'link', attrs: { rel: 'canonical', href: canonical }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:url', content: canonical }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image', content: canonical + 'brand/social.png' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:alt', content: 'Logotipo del ' + siteName }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:title', content: siteName }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: canonical + 'brand/social.png' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image:alt', content: 'Logotipo del ' + siteName }, injectTo: 'head' },
          ] as const : []),
        ];
      },
    },
    generateBundle() {
      const template = readFileSync(new URL('./pages-404.html', import.meta.url), 'utf8');
      const style = /<style>([\s\S]*?)<\/style>/.exec(template)?.[1];
      if (style === undefined) throw new Error('Falta el estilo de la página de error.');
      const hash = createHash('sha256').update(style.replaceAll('\r\n', '\n')).digest('base64');
      this.emitFile({ type: 'asset', fileName: '404.html', source: template.replaceAll('%SITE_BASE%', base)
        .replace('%CONTENT_POLICY%', commonPolicy + "; style-src 'sha256-" + hash + "'") });
      if (canonical) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source:
          '<?xml version="1.0" encoding="UTF-8"?>\n' +
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
          '  <url><loc>' + canonical + '</loc></url>\n</urlset>\n' });
      }
    },
  };
}

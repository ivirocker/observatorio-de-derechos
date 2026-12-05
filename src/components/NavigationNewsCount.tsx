import { useDocumentedNews } from '../data/use-documented-news';
import { formatNumber } from '../design-system/format';

export type NewsInput = Parameters<typeof useDocumentedNews>[0];

export default function NavigationNewsCount({ input }: { input: NewsInput }) {
  const news = useDocumentedNews(input);
  const pending = news.state === 'loading';
  const description = pending ? 'Consultando novedades de los últimos 7 días' :
    formatNumber(news.week.length) + ' novedades documentadas en los últimos 7 días' + (news.partial ? '; recuento parcial: alguna fuente o el historial no está disponible' : '');
  return <span className="primary-nav-news" title={description}>
    <span className="news-entry-count" aria-hidden="true">{pending ? '…' : formatNumber(news.week.length) + (news.partial ? '*' : '')}</span>
    <span id="primary-news-description" className="primary-nav-sr">{description}</span>
    {!pending && news.partial && <span className="primary-nav-partial" aria-hidden="true">Parcial</span>}
  </span>;
}


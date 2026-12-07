import { formatNumber } from '../design-system/format';

export default function NavigationNewsCount({ count, partial }: { count: number; partial: boolean }) {
  const description = (partial ? 'Recuento parcial: ' : '') +
    (count === 1 ? '1 ficha nueva sin consultar' : formatNumber(count) + ' fichas nuevas sin consultar');
  return <span className="primary-nav-news" title={description}>
    <span className="news-entry-count" aria-hidden="true">{count > 99 ? '99+' : count}{partial ? '*' : ''}</span>
    <span id="primary-news-description" className="primary-nav-sr">{description}</span>
  </span>;
}

import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Catalog } from '../shared/model/catalog.ts';
import { SiteHeader } from './components/SiteHeader';
import { loadCatalog } from './data/catalog';
import type { CatalogResult } from './data/catalog';
import { catalogLifetimeMs, isCatalogCopyCurrent, readCatalogCopy } from './data/catalog-copy';
import { formatDate } from './design-system/format';
import { BrandMark, BrandedLoading } from './design-system/BrandMark';
import { pageParams, parseRoute, paths } from './navigation/routes';
import type { Route } from './navigation/routes';
import { useRouteHash } from './navigation/use-route';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { uniqueVotes } from './data/views';
import { useConnectivity, usePwa } from './pwa/use-pwa';

const CatalogPage = lazy(() => import('./pages/CatalogPage').then((module) => ({ default: module.CatalogPage })));

const MethodologyPage = lazy(() => import('./pages/MethodologyPage').then((module) => ({ default: module.MethodologyPage })));

const DashboardPage = lazy(() => import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })));

const TimelinePage = lazy(() => import('./pages/TimelinePage').then((module) => ({ default: module.TimelinePage })));

const ComparePage = lazy(() => import('./pages/ComparePage').then((module) => ({ default: module.ComparePage })));

const ParliamentaryDetailPage = lazy(() => import('./pages/ParliamentaryDetailPage').then((module) => ({ default: module.ParliamentaryDetailPage })));

const LegacyVoteDetail = lazy(() => import('./pages/ParliamentaryDetailPage').then((module) => ({ default: module.LegacyVoteDetail })));

const ParliamentPage = lazy(() => import('./pages/ParliamentPage').then((module) => ({ default: module.ParliamentPage })));

const NewsPage = lazy(() => import('./pages/NewsPage').then((module) => ({ default: module.NewsPage })));

const SourcesPage = lazy(() => import('./pages/SourcesPage').then((module) => ({ default: module.SourcesPage })));

const RadarPage = lazy(() => import('./pages/RadarPage').then((module) => ({ default: module.RadarPage })));

const AssistantPage = lazy(() => import('./pages/AssistantPage').then((module) => ({ default: module.AssistantPage })));

const FollowingPage = lazy(() => import('./pages/FollowingPage').then((module) => ({ default: module.FollowingPage })));

const FeedbackPage = lazy(() => import('./pages/FeedbackPage').then((module) => ({ default: module.FeedbackPage })));

type CatalogState = { status: 'loading' } | CatalogResult;
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <section className="shell content-section page">
      <h1>No se pudo abrir la vista</h1>
      <p role="alert">Recarga la aplicación para volver a intentar la descarga.</p>
      <button type="button" className="button" onClick={() => window.location.reload()}>Recargar aplicación</button>
    </section>;
  }
}

const syncTime = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' });

const titles: Record<Route['page'], string> = {
  home: 'Observatorio de Derechos', dashboard: 'Panorama de los derechos', catalog: 'Explorador de derechos', detail: 'Ficha jurídica',
  timeline: 'Cronología', compare: 'Comparador antes y después', parliament: 'Actividad parlamentaria', news: 'Novedades semanales',
  methodology: 'Metodología', sources: 'Fuentes y transparencia', missing: 'Página no encontrada',
  initiative: 'Iniciativa parlamentaria', vote: 'Votación parlamentaria',
  radar: 'Radar parlamentario', assistant: '¿Cómo me afecta esta ley?', following: 'Seguir temas', feedback: 'Comunicar un posible error',
};

function renderPage(route: Route, catalog: Catalog, params: URLSearchParams) {
  switch (route.page) {
    case 'home':
      return <HomePage catalog={catalog} />;
    case 'catalog':
      return <CatalogPage changes={catalog.release.changes} evidence={catalog.release.evidence} params={params} version={catalog.manifest.dataVersion} />;
    case 'dashboard':
      return <DashboardPage catalog={catalog} params={params} />;
    case 'timeline':
      return <TimelinePage catalog={catalog} params={params} />;
    case 'compare':
      return <ComparePage catalog={catalog} params={params} />;
    case 'parliament':
      return <ParliamentPage catalog={catalog} params={params} />;
    case 'news':
      return <NewsPage catalog={catalog} selected={params.get('week') ?? ''} />;
    case 'methodology':
      return <MethodologyPage catalog={catalog} />;
    case 'sources':
      return <SourcesPage catalog={catalog} />;
    case 'radar':
      return <RadarPage catalog={catalog} params={params} />;
    case 'assistant':
      return <AssistantPage catalog={catalog} params={params} />;
    case 'following':
      return <FollowingPage catalog={catalog} />;
    case 'feedback':
      return <FeedbackPage key={params.get('id')} catalog={catalog} id={params.get('id') ?? ''} />;
    case 'initiative':
      return <ParliamentaryDetailPage id={route.id} kind={route.page} />;
    case 'vote': {
      const existing = uniqueVotes(catalog.release.changes).find(({ vote }) => vote.id === route.id);
      if (existing) return <LegacyVoteDetail vote={existing.vote} records={existing.changes} sources={catalog.release.evidence} />;
      return <ParliamentaryDetailPage id={route.id} kind={route.page} />;
    }
    case 'detail': {
      const record = catalog.release.changes.find(({ id }) => id === route.id);
      if (record) return <DetailPage change={record} evidence={catalog.release.evidence} />;
      break;
    }
  }

  return (
    <section className="shell content-section page">
      <h1>{route.page === 'detail' ? 'Ficha no encontrada' : 'Página no encontrada'}</h1>
      <p>Consulta los documentos disponibles en el corte actual.</p>
      <a href={paths.catalog}>Volver al catálogo</a>
    </section>
  );
}

export function App() {
  const hash = useRouteHash();
  const pathname = hash.split('?')[0] ?? '';
  const route = parseRoute(pathname);
  const previousPath = useRef(pathname);
  const [catalog, setCatalog] = useState<CatalogState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const online = useConnectivity();
  const pwa = usePwa();

  useEffect(() => {
    const controller = new AbortController();
    let reconnectRetry: number | undefined;
    async function synchronize(canRetry: boolean) {
      const value = await loadCatalog(controller.signal);
      if (controller.signal.aborted) return;
      setCatalog((current) => value.status === 'failed' && current.status === 'ready' &&
        isCatalogCopyCurrent(current.syncedAt, Date.now()) ? { ...current, source: 'copy' } : value);
      if (canRetry && value.status === 'ready' && value.source === 'copy' && navigator.onLine) {
        reconnectRetry = window.setTimeout(() => { void synchronize(false).catch(() => undefined); }, 1_000);
      }
    }
    void synchronize(true).catch(() => {
      if (!controller.signal.aborted) setCatalog({ status: 'failed' });
    });
    return () => {
      window.clearTimeout(reconnectRetry);
      controller.abort();
    };
  }, [attempt]);

  useEffect(() => {
    const sync = () => { if (navigator.onLine) setAttempt((previous) => previous + 1); };
    const interval = window.setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 60 * 60 * 1000);
    window.addEventListener('online', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (catalog.status !== 'ready') return;
    const ends = catalog.syncedAt + catalogLifetimeMs;
    const expire = () => {
      if (isCatalogCopyCurrent(catalog.syncedAt, Date.now())) return;
      setCatalog((current) => current === catalog ? { status: 'expired' } : current);
      void readCatalogCopy(import.meta.env.BASE_URL, Date.now()).catch(() => undefined);
      if (navigator.onLine) setAttempt((previous) => previous + 1);
    };
    const timeout = window.setTimeout(expire, Math.max(0, ends - Date.now()));
    document.addEventListener('visibilitychange', expire);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener('visibilitychange', expire);
    };
  }, [catalog]);

  const title = route.page === 'detail' && catalog.status === 'ready'
    ? catalog.catalog.release.changes.find(({ id }) => id === route.id)?.title ?? 'Ficha no encontrada'
    : titles[route.page];

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    document.getElementById('contenido')?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    document.title = title === titles.home ? title : title + ' | ' + titles.home;
  }, [title]);

  return (
    <>
      <SiteHeader page={route.page} />
      <main id="contenido" tabIndex={-1}>
        {(catalog.status === 'ready' || pwa.canInstall || pwa.updateAvailable) && <div className="pwa-bar">
          <div className="shell pwa-bar-inner">
            {catalog.status === 'ready' && <div>
              {(!online || catalog.source === 'copy') && <p role="status">{online ? 'El catálogo en línea no está disponible.' : 'Sin conexión.'}
                {' '}La información corresponde a la última sincronización disponible.</p>}
              {!catalog.offlineAvailable && <p role="status">El navegador no pudo guardar el catálogo para consultarlo sin conexión.</p>}
              <p>Última sincronización del catálogo <time dateTime={new Date(catalog.syncedAt).toISOString()}>{syncTime.format(catalog.syncedAt)}</time>.
                {' '}Revisión jurídica del corte <time dateTime={catalog.catalog.manifest.reviewedOn}>{formatDate(catalog.catalog.manifest.reviewedOn)}</time>.</p>
            </div>}
            {pwa.canInstall && <button className="button" type="button" onClick={pwa.install}>Instalar Observatorio</button>}
            {pwa.updateAvailable && <button className="button" type="button" onClick={pwa.activateUpdate}>Nueva versión disponible. Actualizar</button>}
          </div>
        </div>}
        {catalog.status === 'ready' && <PageBoundary key={pathname}>
          <Suspense fallback={<BrandedLoading>Cargando la vista…</BrandedLoading>}>
            {renderPage(route, catalog.catalog, pageParams(hash))}
          </Suspense>
        </PageBoundary>}
        {catalog.status === 'loading' && <BrandedLoading>Cargando el catálogo…</BrandedLoading>}
        {(catalog.status === 'failed' || catalog.status === 'expired') && (
          <section className="shell content-section page">
            <h1>No se pudo cargar el catálogo</h1>
            <p role="alert">{catalog.status === 'expired' ? 'La copia sin conexión ha caducado. Conéctate para sincronizar un corte válido.' :
              online ? 'La versión de datos no está disponible o no supera la validación.' :
              'No hay una copia válida guardada. Conéctate para descargar el catálogo.'}</p>
            <button type="button" className="button" onClick={() => {
              setCatalog({ status: 'loading' });
              setAttempt((previous) => previous + 1);
            }}>Reintentar</button>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="shell footer-layout">
          <a className="footer-brand" href={paths.home}><BrandMark />Observatorio de Derechos</a>
          <nav aria-label="Enlaces de información">
            <a href={paths.compare}>Comparador</a>
            <a href={paths.radar}>Radar parlamentario</a>
            <a href={paths.assistant}>Asistente informativo</a>
            <a href={paths.following}>Seguir temas</a>
            <a href={paths.methodology}>Metodología y cobertura</a>
            <a href={paths.sources}>Fuentes y transparencia</a>
            <a href={paths.feedback}>Avisar de un error</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

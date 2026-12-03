import { useEffect, useRef, useState } from 'react';
import type { Catalog } from '../shared/model/catalog.ts';
import { SiteHeader } from './components/SiteHeader';
import { loadCatalog } from './data/catalog';
import { pageParams, parseRoute, paths } from './navigation/routes';
import type { Route } from './navigation/routes';
import { useRouteHash } from './navigation/use-route';
import { CatalogPage } from './pages/CatalogPage';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { MethodologyPage } from './pages/MethodologyPage';
import { DashboardPage } from './pages/DashboardPage';
import { TimelinePage } from './pages/TimelinePage';
import { ComparePage } from './pages/ComparePage';
import { ParliamentPage } from './pages/ParliamentPage';
import { NewsPage } from './components/WeeklyNews';
import { SourcesPage } from './pages/SourcesPage';

type CatalogState = { status: 'loading' | 'failed' } | { status: 'ready'; catalog: Catalog };

const titles: Record<Route['page'], string> = {
  home: 'Observatorio de Derechos', dashboard: 'Panorama de los derechos', catalog: 'Explorador de derechos', detail: 'Ficha jurídica',
  timeline: 'Cronología', compare: 'Comparador antes y después', parliament: 'Actividad parlamentaria', news: 'Novedades semanales',
  methodology: 'Metodología', sources: 'Fuentes y transparencia', missing: 'Página no encontrada',
};

function renderPage(route: Route, catalog: Catalog, params: URLSearchParams) {
  switch (route.page) {
    case 'home':
      return <HomePage catalog={catalog} />;
    case 'catalog':
      return <CatalogPage changes={catalog.release.changes} params={params} />;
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

  useEffect(() => {
    const controller = new AbortController();
    void loadCatalog(controller.signal).then(
      (value) => {
        if (!controller.signal.aborted) setCatalog({ status: 'ready', catalog: value });
      },
      () => {
        if (!controller.signal.aborted) setCatalog({ status: 'failed' });
      },
    );
    return () => controller.abort();
  }, [attempt]);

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
        {catalog.status === 'ready' && renderPage(route, catalog.catalog, pageParams(hash))}
        {catalog.status === 'loading' && <p className="shell content-section" role="status">Cargando el catálogo…</p>}
        {catalog.status === 'failed' && (
          <section className="shell content-section page">
            <h1>No se pudo cargar el catálogo</h1>
            <p role="alert">La versión de datos no está disponible o no supera la validación.</p>
            <button type="button" className="button" onClick={() => {
              setCatalog({ status: 'loading' });
              setAttempt((previous) => previous + 1);
            }}>Reintentar</button>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="shell footer-layout">
          <a className="footer-brand" href={paths.home}>Observatorio de Derechos</a>
          <nav aria-label="Enlaces de información">
            <a href={paths.compare}>Comparador</a>
            <a href={paths.methodology}>Metodología y cobertura</a>
            <a href={paths.sources}>Fuentes y transparencia</a>
          </nav>
        </div>
      </footer>
    </>
  );
}

import { useEffect, useState } from 'react';
import type { Catalog } from '../shared/model/catalog.ts';
import { SiteHeader } from './components/SiteHeader';
import { loadCatalog } from './data/catalog';
import { parseRoute, paths } from './navigation/routes';
import type { Route } from './navigation/routes';
import { useRouteHash } from './navigation/use-route';
import { CatalogPage } from './pages/CatalogPage';
import { DetailPage } from './pages/DetailPage';
import { HomePage } from './pages/HomePage';
import { MethodologyPage } from './pages/MethodologyPage';

type CatalogState = { status: 'loading' | 'failed' } | { status: 'ready'; catalog: Catalog };

function renderPage(route: Route, catalog: Catalog) {
  switch (route.page) {
    case 'home':
      return <HomePage catalog={catalog} />;
    case 'catalog':
      return <CatalogPage changes={catalog.release.changes} />;
    case 'methodology':
      return <MethodologyPage manifest={catalog.manifest} />;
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
  const route = parseRoute(hash);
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

  useEffect(() => {
    window.scrollTo(0, 0);
    if (hash) document.getElementById('contenido')?.focus({ preventScroll: true });
  }, [hash]);

  return (
    <>
      <SiteHeader page={route.page} />
      <main id="contenido" tabIndex={-1}>
        {catalog.status === 'ready' && renderPage(route, catalog.catalog)}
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
        <div className="shell footer-layout"><span>Observatorio de Derechos</span><a href={paths.methodology}>Metodología y cobertura</a></div>
      </footer>
    </>
  );
}

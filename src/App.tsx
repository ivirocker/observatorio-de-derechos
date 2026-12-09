import { useUnreadNews } from './data/unread-news';
import { siteName } from '../config/site-identity';
import { usePersonalLibrary } from './data/personal-library';
import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { PrimaryNavigation } from './components/PrimaryNavigation';
import { madridDay } from './data/recent-votes';
import { useDocumentedNews } from './data/use-documented-news';
import { newsPeriod, newsEventDate } from './data/news-links';
import { loadCatalog, type CatalogResult } from './data/catalog';
import { catalogLifetimeMs, isCatalogCopyCurrent, readCatalogCopy } from './data/catalog-copy';
import { useCongressRegister } from './data/congress-register';
import { useParliamentaryCut } from './data/parliamentary';
import { formatDate } from './design-system/format';
import { BrandMark, BrandedLoading } from './design-system/BrandMark';
import { pageParams, parseRoute, paths } from './navigation/routes';
import { useRouteHash } from './navigation/use-route';
import { followVoteListNavigation } from './navigation/vote-list-position';
import { useConnectivity, usePwa } from './pwa/use-pwa';

function memoImport<T>(load: () => Promise<T>) {
  let pending: Promise<T> | undefined;
  return () => (pending ??= load().catch(error => {
    pending = undefined;
    throw error;
  }));
}

const loadAboutPage = memoImport(() => import('./pages/AboutPage'));
const AboutPage = lazy(loadAboutPage);
const loadParliamentPage = memoImport(() => import('./pages/ParliamentPage').then(module => ({ default: module.ParliamentPage })));
const ParliamentPage = lazy(loadParliamentPage);
const loadPersonalPage = memoImport(() => import('./pages/PersonalPage'));
const PersonalPage = lazy(loadPersonalPage);
const loadVoteFeedbackPage = memoImport(() => import('./pages/VoteFeedbackPage'));
const VoteFeedbackPage = lazy(loadVoteFeedbackPage);
const loadNewsPage = memoImport(() => import('./pages/NewsPage'));
const NewsPage = lazy(loadNewsPage);
const loadGroupComparisonPage = memoImport(() => import('./pages/GroupComparisonPage'));
const GroupComparisonPage = lazy(loadGroupComparisonPage);
const loadVoteDetailPage = memoImport(() => import('./pages/ParliamentaryDetailPage').then((module) => ({ default: module.VoteDetailPage })));
const VoteDetailPage = lazy(loadVoteDetailPage);
const syncTime = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
type CatalogState = { status: 'loading' } | CatalogResult;
type VoteBuilder = typeof import('./data/congress-votes').publicCongressVotes;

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

export function App() {
  const personal = usePersonalLibrary();
  const hash = useRouteHash();
  const pathname = hash.split('?')[0] ?? '';
  const route = parseRoute(pathname);
  const params = pageParams(hash);
  const previousPath = useRef(pathname);
  const [catalog, setCatalog] = useState<CatalogState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [catalogSettled, setCatalogSettled] = useState(0);
  const [parliamentAttempt, setParliamentAttempt] = useState(0);
  const [registerAttempt, setRegisterAttempt] = useState(0);
  const online = useConnectivity();
  const pwa = usePwa();
  const parliament = useParliamentaryCut(parliamentAttempt);
  const register = useCongressRegister(registerAttempt);
  const legacy = catalog.status === 'ready' ? catalog.catalog : undefined;
  const [buildVotes, setBuildVotes] = useState<VoteBuilder>();
  const [builderFailed, setBuilderFailed] = useState(false);
  useEffect(() => {
    let active = true;
    // Fetch the editorial and reconciliation module in parallel with the three official data cuts.
    void import('./data/congress-votes').then(module => {
      if (active) setBuildVotes(() => module.publicCongressVotes);
    }).catch(() => { if (active) setBuilderFailed(true); });
    return () => { active = false; };
  }, []);
  const selection = useMemo(() => buildVotes?.(legacy?.release.changes ?? [], parliament.data, register.data?.votes,
    legacy?.release.evidence), [buildVotes, legacy, parliament.data, register.data]);
  const votes = selection?.votes ?? [];
  const today = madridDay();
  const newsReturn = route.page === 'vote' ? params.get('volver') : null;
  const newsParams = route.page === 'news' ? params : newsReturn?.startsWith(paths.news) ? pageParams(newsReturn) : undefined;
  const news = useDocumentedNews({enabled:Boolean(newsParams),votes,register:register.data?.votes,catalog:legacy,inventory:parliament.data,today,days:newsParams ? newsPeriod(newsParams) : 7,end:newsParams && newsEventDate(newsParams,today)});
  const vote = route.page === 'vote' ? votes.find(({ id, aliases }) => id === route.id || aliases.includes(route.id)) : undefined;
  const related = route.page === 'detail' || route.page === 'initiative' ? { id: route.id, kind: route.page } : undefined;
  const atIndex = route.page === 'home' || route.page === 'parliament' || route.page === 'catalog';
  const showList = atIndex || Boolean(related);
  const informationPage = route.page === 'about' || route.page === 'methodology' || route.page === 'sources';
  useEffect(() => {
    // Prepare only the active view while its validated data are still loading.
    const prepare = showList ? loadParliamentPage : informationPage ? loadAboutPage
      : route.page === 'vote' ? loadVoteDetailPage : route.page === 'compare' ? loadGroupComparisonPage
      : route.page === 'news' ? loadNewsPage : route.page === 'following' ? loadPersonalPage
      : route.page === 'feedback' ? loadVoteFeedbackPage : undefined;
    if (prepare) void prepare().catch(() => undefined);
  }, [showList, informationPage, route.page]);
  const loading = !buildVotes || catalog.status === 'loading' || parliament.state === 'loading' || (register.loading && !vote);
  const available = Boolean(legacy || parliament.data || register.data?.votes.length);
  const registerUnavailable = !register.loading && !register.data;
  const registerCopy = register.source === 'copy' && register.data;
  const partial = available && (catalog.status !== 'ready' || parliament.state === 'failed' || registerUnavailable);
  const catalogNotice = catalog.status === 'ready' && (!online || catalog.source === 'copy' || !catalog.offlineAvailable);
  const parliamentCopy = parliament.state === 'ready' && parliament.copy;
  const refreshing = attempt !== catalogSettled || parliament.refreshing || register.refreshing;
  const missingSources = [
    catalog.status === 'failed' || catalog.status === 'expired' ? 'catálogo normativo' : null,
    parliament.state === 'failed' ? 'inventario parlamentario' : null,
    registerUnavailable ? 'registro automático del Congreso' : null,
  ].filter(Boolean);
  const showDataNotice = !loading && (partial || parliamentCopy || registerCopy || (!available &&
    (route.page === 'following' || route.page === 'feedback' || informationPage)));
  const showRetry = !loading && (showDataNotice || (catalog.status === 'ready' && catalog.source === 'copy'));
  function retryData() {
    if (!online || refreshing) return;
    if (catalog.status !== 'ready' || catalog.source === 'copy') setAttempt(value => value + 1);
    if (parliament.state === 'failed' || parliamentCopy) setParliamentAttempt(value => value + 1);
    if (registerUnavailable || registerCopy) setRegisterAttempt(value => value + 1);
  }
  const unread = useUnreadNews(votes, Boolean(selection && !builderFailed && !loading && !register.loading && !partial &&
    available && online && !registerCopy && !parliamentCopy && catalog.status === 'ready' && catalog.source !== 'copy'));
  const updateInfo = {
    online, partial, loading: !builderFailed && loading,
    unavailable: builderFailed || (!loading && !available),
    checkedOn: register.data?.index.checkedOn, inventoryReviewedOn: parliament.data?.reviewedOn,
    legalReviewedOn: legacy?.manifest.reviewedOn,
    cached: Boolean(registerCopy || parliamentCopy || (catalog.status === 'ready' && catalog.source === 'copy')),
  };
  const title = route.page === 'about' ? 'Acerca del Observatorio' : route.page === 'methodology' ? 'Metodología y criterios' : route.page === 'sources' ? 'Fuentes y fiabilidad' : showList ? 'Votaciones del Congreso' : route.page === 'compare' ? 'Cómo votan los grupos' : route.page === 'news' ? 'Novedades' : route.page === 'following' ? 'Mi espacio' : route.page === 'feedback' ? 'Comunicar un error o aportar una fuente' : vote?.title ?? 'Ficha no encontrada';
  const unavailable = catalog.status === 'expired' ? 'La copia sin conexión ha caducado. Conéctate para sincronizar un corte válido.' :
    online ? 'Las fuentes de datos no están disponibles o no superan la validación.' :
    'No hay una copia válida guardada. Conéctate para descargar el catálogo.';

  useEffect(() => {
    const controller = new AbortController();
    let reconnectRetry: number | undefined;
    async function synchronize(canRetry: boolean) {
      const value = await loadCatalog(controller.signal);
      if (controller.signal.aborted) return;
      setCatalog((current) => value.status !== 'ready' && current.status === 'ready' &&
        isCatalogCopyCurrent(current.syncedAt, Date.now()) ? { ...current, source: 'copy' } : value);
      setCatalogSettled(attempt);
      if (canRetry && value.status === 'ready' && value.source === 'copy' && navigator.onLine) {
        reconnectRetry = window.setTimeout(() => { void synchronize(false).catch(() => undefined); }, 1_000);
      }
    }
    void synchronize(true).catch(() => {
      if (!controller.signal.aborted) {
        setCatalog(current => current.status === 'ready' && isCatalogCopyCurrent(current.syncedAt, Date.now())
          ? { ...current, source: 'copy' } : { status: 'failed' });
        setCatalogSettled(attempt);
      }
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

  useEffect(() => {
    if (previousPath.current === pathname) return;
    followVoteListNavigation(previousPath.current, pathname);
    previousPath.current = pathname;
    window.scrollTo(0, 0);
    document.getElementById('contenido')?.focus({ preventScroll: true });
  }, [pathname]);

  useEffect(() => {
    document.title = title + ' | ' + siteName;
  }, [title]);

  function renderPage() {
    if (informationPage) return <AboutPage section={route.page === 'sources' ? 'sources' : route.page === 'methodology' ? 'methodology' : 'about'} updateInfo={updateInfo} votes={votes} scopeCounts={selection?.counts} register={route.page==='sources'?register.data?.votes:undefined} />;
    if (!showList && route.page !== 'vote' && route.page !== 'compare' && route.page !== 'news' && route.page !== 'following' && route.page !== 'feedback') return <section className="shell content-section page">
      <h1>Página no encontrada</h1>
    </section>;
    if (route.page === 'following') return <PersonalPage votes={votes} personal={personal} outOfScope={selection?.excluded} catalog={legacy} inventory={parliament.data}
      catalogState={builderFailed || (!available && !loading) ? 'unavailable' : loading ? 'loading' : partial ? 'partial' : 'ready'} />;
    if (route.page === 'feedback') { const requested = params.get('vote'); const reported = votes.find(vote=>vote.id===requested||vote.aliases.includes(requested??'')); return <VoteFeedbackPage vote={reported} requestedUnavailable={Boolean(requested && !reported && (builderFailed || !loading))} version={legacy?.manifest.dataVersion??parliament.data?.dataVersion??'No disponible'} />; }
    if (builderFailed) return <section className="shell content-section page"><h1>No se pudieron cargar las votaciones</h1><p role="alert">No se pudo cargar el módulo de documentación. No se mostrarán resultados incompletos por este fallo.</p><button className="button" type="button" onClick={() => window.location.reload()}>Reintentar</button></section>;
    if (loading) return <BrandedLoading>Cargando las votaciones…</BrandedLoading>;
    if (!available) return <section className="shell content-section page">
      <h1>No se pudieron cargar las votaciones</h1>
      <p role="alert">{unavailable}</p>
      <button type="button" className="button" disabled={!online || refreshing} onClick={retryData}>{refreshing ? 'Reintentando…' : 'Reintentar'}</button>
    </section>;
    if (route.page === 'news') return <NewsPage news={news} votes={votes} register={register.data?.votes} catalog={legacy} inventory={parliament.data} params={params} personal={personal} unread={unread} />;
    if (route.page === 'compare') return <GroupComparisonPage votes={votes} params={params} />;
    if (showList) return <ParliamentPage votes={votes} params={params} related={related} inventory={parliament.data} catalog={legacy} personal={personal} />;
    if (vote) {
      const back = params.get('volver') ?? '';
      const target = parseRoute(back.split('?')[0] ?? '');
      const local = back.startsWith('#/') && ['home', 'parliament', 'catalog', 'detail', 'initiative', 'compare', 'news', 'following'].includes(target.page);
      return <VoteDetailPage vote={vote} votes={votes} catalog={legacy} inventory={parliament.data} back={local ? back : paths.parliament} personal={personal} onConsult={unread.mark} />;
    }
    const omitted=route.page==='vote'?selection?.excluded.get(route.id):undefined;
    if(omitted)return <section className="shell content-section page"><h1>{omitted.state==='pending'?'Votación pendiente de revisión de alcance':'Votación fuera del alcance del Observatorio'}</h1><p>{omitted.reason}</p><p>El registro original se conserva para comprobación documental. El catálogo público se centra en decisiones legislativas que afectan directamente a derechos, obligaciones, prestaciones o garantías de la ciudadanía.</p></section>;
    return <section className="shell content-section page">
      <h1>{partial ? 'Votación no disponible' : 'Votación no encontrada'}</h1>
      {partial && <p role="alert">{unavailable}</p>}
    </section>;
  }

  return (
    <>
      <SiteHeader atIndex={atIndex} readingKey={route.page === 'vote' && vote ? pathname : undefined} updateInfo={updateInfo} pwa={pwa} />
      <PrimaryNavigation route={route} hash={hash} params={params} newsCount={unread.initialized && available && !loading && !builderFailed ? unread.unread.size : 0} newsPartial={unread.partial} />
      <main id="contenido" tabIndex={-1}>
        {(catalogNotice || showDataNotice || pwa.canInstall || pwa.updateAvailable) && <div className="pwa-bar">
          <div className="shell pwa-bar-inner">
            {catalogNotice && <div>
              {(!online || catalog.source === 'copy') && <p role="status">{online ? 'El catálogo en línea no está disponible.' : 'Sin conexión.'}
                {' '}La información corresponde a la última sincronización disponible.</p>}
              {!catalog.offlineAvailable && <p role="status">El navegador no pudo guardar el catálogo para consultarlo sin conexión.</p>}
            </div>}
            {showDataNotice && missingSources.length > 0 &&
              <p role="status">{available ? 'Datos parciales. Se muestran las votaciones recuperadas.' : 'Las votaciones no están disponibles en esta sesión.'}
                {' '}No se pudo cargar: {missingSources.join(', ')}.</p>}
            {showRetry && online && <button className="button" type="button" disabled={refreshing} onClick={retryData}>
              {refreshing ? 'Reintentando…' : 'Reintentar carga de datos'}
            </button>}
            {parliamentCopy && <p role="status">Copia parlamentaria sin conexión · Corte del {formatDate(parliament.data.reviewedOn)}</p>}
            {registerCopy && <p role="status">Copia del registro del Congreso · Última consulta documentada del {formatDate(registerCopy.index.checkedOn)}. No se pudo recuperar el registro en línea.</p>}
            {pwa.canInstall && <button className="button" type="button" onClick={pwa.install}>Instalar Observatorio</button>}
            {pwa.updateAvailable && <button className="button" type="button" onClick={pwa.activateUpdate}>Nueva versión disponible. Actualizar</button>}
          </div>
        </div>}
        <PageBoundary key={pathname}>
          <Suspense fallback={<BrandedLoading>Cargando la ficha…</BrandedLoading>}>
            {renderPage()}
          </Suspense>
        </PageBoundary>
      </main>
      <footer className="site-footer">
        <div className="shell footer-layout">
          <a className="footer-brand" href={paths.home}><BrandMark />{siteName}</a>
          <p className="footer-credit"><a href={paths.about}>Una iniciativa de Iván López Matesanz <span>· Conoce el origen del proyecto</span></a></p>
          {catalog.status === 'ready' && <p>Última sincronización del catálogo <time dateTime={new Date(catalog.syncedAt).toISOString()}>{syncTime.format(catalog.syncedAt)}</time>.
            {' '}Revisión jurídica del corte <time dateTime={catalog.catalog.manifest.reviewedOn}>{formatDate(catalog.catalog.manifest.reviewedOn)}</time>.</p>}
        </div>
      </footer>
    </>
  );
}

import { siteName, siteNameLead, siteNameQualifier } from '../../config/site-identity';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BrandMark } from '../design-system/BrandMark';
import { ThemeButton, useAppearance, type Appearance } from '../design-system/ThemeButton';
import { paths, withParams } from '../navigation/routes';
import { validSearchValue } from '../data/search-criteria';
import { UpdateDetails, type UpdateInfo } from './UpdateDetails';

type PwaActions = { canInstall: boolean; install: () => void; updateAvailable: boolean; activateUpdate: () => void };
type IconName = 'search' | 'more' | 'close' | 'info' | 'book' | 'shield' | 'share' | 'download' | 'refresh' | 'chevron' | 'appearance';
const iconPaths: Record<IconName, string> = {
  search:'M21 21l-5-5M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 0 1 15 0Z',
  more:'M12 5h.01M12 12h.01M12 19h.01',
  close:'m6 6 12 12M18 6 6 18',
  info:'M12 11v5m0-8h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  book:'M12 6v15M3 4h5a4 4 0 0 1 4 3 4 4 0 0 1 4-3h5v15h-5a4 4 0 0 0-4 2 4 4 0 0 0-4-2H3Z',
  shield:'M12 3 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6Zm-4 9 3 3 5-6',
  share:'M8 11l8-5m-8 7 8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm14-8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  refresh:'M20 7v5h-5M4 17v-5h5M5 8a8 8 0 0 1 13-3l2 3M4 16l2 3a8 8 0 0 0 13-3',
  chevron:'m9 6 6 6-6 6',
  appearance:'M12 3a9 9 0 1 0 9 9h-3a6 6 0 0 1-6-6Z',
};
function HeaderIcon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? '3.2' : '1.7'} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={iconPaths[name]}/></svg>;
}

function ReadingProgress({ readingKey }: { readingKey?: string }) {
  const meter = useRef<HTMLProgressElement>(null);
  useEffect(() => {
    const element = meter.current;
    if (!readingKey || !element) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const root = document.scrollingElement ?? document.documentElement;
      const extent = Math.max(0, root.scrollHeight - root.clientHeight);
      element.value = extent ? Math.min(1, Math.max(0, root.scrollTop / extent)) : 0;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    const main = document.querySelector('main');
    if (main) observer.observe(main);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [readingKey]);
  return readingKey ? <progress key={readingKey} ref={meter} className="header-reading-progress" max={1} value={0} aria-hidden="true"/> : null;
}

export function SiteHeader({ atIndex, readingKey, updateInfo, pwa }: { atIndex: boolean; readingKey?: string; updateInfo: UpdateInfo; pwa: PwaActions }) {
  const header = useRef<HTMLElement>(null);
  const searchDialog = useRef<HTMLDialogElement>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const shareInput = useRef<HTMLInputElement>(null);
  const [shareState, setShareState] = useState('');
  const [showShareLink, setShowShareLink] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const appearance = useAppearance();
  const shareUrl = new URL(import.meta.env.BASE_URL, window.location.origin).href;
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty('--site-header-height', element.getBoundingClientRect().height + 'px');
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-header-height');
    };
  }, []);
  useEffect(() => {
    const closeDialogs = () => {
      searchDialog.current?.close();
      menuDialog.current?.close();
    };
    window.addEventListener('hashchange', closeDialogs);
    return () => window.removeEventListener('hashchange', closeDialogs);
  }, []);
  function openSearch() {
    if (searchInput.current) searchInput.current.value = '';
    searchDialog.current?.showModal();
    searchInput.current?.focus();
  }
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchInput.current?.value.trim() ?? '';
    if (!query || !validSearchValue('q', query)) return;
    searchDialog.current?.close();
    const target = withParams(paths.parliament, { q: query });
    if (window.location.hash === target) {
      window.scrollTo(0, 0);
      document.getElementById('contenido')?.focus({ preventScroll: true });
    } else {
      window.location.hash = target;
    }
  }
  async function share() {
    setShareState('');
    try {
      if (navigator.share) {
        await navigator.share({ title: siteName, url: shareUrl });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
    try {
      if (!navigator.clipboard) throw new Error('Portapapeles no disponible');
      await navigator.clipboard.writeText(shareUrl);
      setShareState('Enlace copiado.');
    } catch {
      setShowShareLink(true);
      setShareState('Puedes seleccionar y copiar el enlace.');
    }
  }
  function install() {
    if (pwa.canInstall) {
      menuDialog.current?.close();
      pwa.install();
    } else setShowInstallHelp(value => !value);
  }
  const closeMenu = () => menuDialog.current?.close();
  return (
    <header ref={header} className="site-header">
      <div className="shell header-layout">
        <a className="skip-link" href="#contenido" onClick={(event) => {
          event.preventDefault();
          document.getElementById('contenido')?.focus();
        }}>Saltar al contenido</a>
        <a href={paths.home} className="brand" translate="no" aria-label={siteName} aria-current={atIndex ? 'page' : undefined}>
          <BrandMark />
          <span className="brand-name">{siteNameLead}<br />{siteNameQualifier}</span>
        </a>
        <div className="header-controls">
          <button type="button" className="header-icon-button" aria-label="Buscar en el Observatorio" title="Buscar en el Observatorio" aria-haspopup="dialog" aria-controls="header-search-dialog" onClick={openSearch}><HeaderIcon name="search"/></button>
          <ThemeButton theme={appearance.theme} choose={appearance.choose}/>
          <button type="button" className="header-icon-button" aria-label="Más opciones" title="Más opciones" aria-haspopup="dialog" aria-controls="header-menu-dialog" onClick={() => menuDialog.current?.showModal()}><HeaderIcon name="more"/></button>
        </div>
      </div>
      <ReadingProgress readingKey={readingKey}/>
      <dialog ref={searchDialog} id="header-search-dialog" className="header-dialog header-search-dialog" aria-labelledby="header-search-title">
        <div className="header-dialog-heading"><h2 id="header-search-title">Buscar votaciones</h2><button className="header-icon-button" type="button" aria-label="Cerrar buscador" onClick={() => searchDialog.current?.close()}><HeaderIcon name="close"/></button></div>
        <form className="header-search-form" onSubmit={search}>
          <label htmlFor="header-search-input">Asunto, ley o expediente</label>
          <input ref={searchInput} id="header-search-input" type="search" name="q" maxLength={180} required autoComplete="off" placeholder="Jornada laboral, pensiones, vivienda…"/>
          <p>Busca en todas las votaciones del catálogo, sin los filtros de la sección actual.</p>
          <button type="submit" className="button header-search-submit"><HeaderIcon name="search"/>Buscar</button>
        </form>
      </dialog>
      <dialog ref={menuDialog} id="header-menu-dialog" className="header-dialog header-menu-dialog" aria-labelledby="header-menu-title">
        <div className="header-dialog-heading"><h2 id="header-menu-title">{siteName}</h2><button className="header-icon-button" type="button" aria-label="Cerrar opciones" onClick={closeMenu}><HeaderIcon name="close"/></button></div>
        <div className="header-menu-links">
          <a href={paths.about} onClick={closeMenu}><HeaderIcon name="info"/><span>Acerca del Observatorio</span><HeaderIcon name="chevron"/></a>
          <a href={paths.methodology} onClick={closeMenu}><HeaderIcon name="book"/><span>Metodología y criterios</span><HeaderIcon name="chevron"/></a>
          <a href={paths.sources} onClick={closeMenu}><HeaderIcon name="shield"/><span>Fuentes y fiabilidad</span><HeaderIcon name="chevron"/></a>
          <details className="header-menu-disclosure"><summary><HeaderIcon name="refresh"/><span>Estado de actualización</span><HeaderIcon name="chevron"/></summary><UpdateDetails info={updateInfo}/>{pwa.updateAvailable && <button className="button" type="button" onClick={pwa.activateUpdate}>Actualizar a la nueva versión</button>}</details>
          <button type="button" onClick={() => void share()}><HeaderIcon name="share"/><span>Compartir aplicación</span><HeaderIcon name="chevron"/></button>
          {shareState && <p className="header-menu-note" role="status">{shareState}</p>}
          {showShareLink && <input ref={shareInput} className="header-share-url" aria-label="Enlace para compartir" readOnly value={shareUrl} onFocus={event => event.currentTarget.select()}/>}
          <button type="button" onClick={install} aria-expanded={pwa.canInstall ? undefined : showInstallHelp}><HeaderIcon name="download"/><span>Instalar aplicación</span><HeaderIcon name="chevron"/></button>
          {showInstallHelp && <p className="header-menu-note">Si todavía no está instalada, abre el menú de tu navegador y busca «Instalar aplicación» o «Añadir a pantalla de inicio». Si no aparece, tu navegador no ofrece la instalación en este momento.</p>}
        </div>
        <fieldset className="header-appearance">
          <legend><HeaderIcon name="appearance"/>Apariencia</legend>
          <div className="header-theme-options">{(['light','dark','system'] as const).map(value => <label key={value} data-selected={appearance.selection === value}><input type="radio" name="appearance" value={value} checked={appearance.selection === value} onChange={() => appearance.choose(value as Appearance)}/><span>{value === 'light' ? 'Claro' : value === 'dark' ? 'Oscuro' : 'Automático'}</span></label>)}</div>
        </fieldset>
        <p className="header-menu-footnote">Iniciativa ciudadana independiente · Información basada en fuentes oficiales.</p>
      </dialog>
    </header>
  );
}

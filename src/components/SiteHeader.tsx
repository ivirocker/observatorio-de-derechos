import emblem from '../design-system/observatorio-emblema.webp?no-inline';
import { ThemeButton } from '../design-system/ThemeButton';
import { paths } from '../navigation/routes';
import type { Route } from '../navigation/routes';

const links = [
  { page: 'dashboard', label: 'Panorama' }, { page: 'catalog', label: 'Explorar' },
  { page: 'timeline', label: 'Cronología' }, { page: 'parliament', label: 'Parlamento' },
  { page: 'news', label: 'Novedades' }, { page: 'methodology', label: 'Metodología' },
] as const;

function Navigation({ page, mobile = false }: { page: Route['page']; mobile?: boolean }) {
  return links.map(({ page: target, label }) => (
    <a key={target} href={paths[target]}
      onClick={mobile ? (event) => {
        const menu = event.currentTarget.closest('details');
        menu?.removeAttribute('open');
        menu?.querySelector('summary')?.focus();
      } : undefined}
      aria-current={page === target ? 'page' : target === 'catalog' && (page === 'detail' || page === 'compare') ? 'location' : undefined}>
      {label}
    </a>
  ));
}

export function SiteHeader({ page }: { page: Route['page'] }) {
  return (
    <header className="site-header">
      <div className="shell header-layout">
        <a
          className="skip-link"
          href="#contenido"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById('contenido')?.focus();
          }}
        >
          Saltar al contenido
        </a>
        <a href={paths.home} className="brand" translate="no" aria-current={page === 'home' ? 'page' : undefined}>
          <img className="brand-mark" src={emblem} width={112} height={72} alt="" />
          <span>Observatorio<br />de Derechos</span>
        </a>
        <nav className="site-nav desktop-nav" aria-label="Navegación principal">
          <Navigation page={page} />
        </nav>
        <div className="header-controls">
          <ThemeButton />
          <details className="mobile-menu">
            <summary><span className="menu-icon" aria-hidden="true" /><span className="visually-hidden">Menú de navegación</span></summary>
            <nav className="site-nav" aria-label="Navegación principal"><Navigation page={page} mobile /></nav>
          </details>
        </div>
      </div>
    </header>
  );
}

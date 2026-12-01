import { ThemeButton } from '../design-system/ThemeButton';
import { paths } from '../navigation/routes';
import type { Route } from '../navigation/routes';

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
        <a href={paths.home} className="brand"><span className="brand-mark" aria-hidden="true" />Observatorio de Derechos</a>
        <nav className="site-nav" aria-label="Navegación principal">
          <a href={paths.home} aria-current={page === 'home' ? 'page' : undefined}>Inicio</a>
          <a href={paths.catalog} aria-current={page === 'catalog' || page === 'detail' ? 'page' : undefined}>Catálogo</a>
          <a href={paths.methodology} aria-current={page === 'methodology' ? 'page' : undefined}>Metodología</a>
        </nav>
        <ThemeButton />
      </div>
    </header>
  );
}

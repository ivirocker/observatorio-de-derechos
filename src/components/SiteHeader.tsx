import { BrandMark } from '../design-system/BrandMark';
import { ThemeButton } from '../design-system/ThemeButton';
import { paths } from '../navigation/routes';

export function SiteHeader({ atIndex }: { atIndex: boolean }) {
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
        <a href={paths.home} className="brand" translate="no" aria-label="Observatorio de Derechos" aria-current={atIndex ? 'page' : undefined}>
          <BrandMark />
          <span className="brand-name">Observatorio<br />de Derechos</span>
        </a>
        <div className="header-controls">
          <ThemeButton />
        </div>
      </div>
    </header>
  );
}

import { useEffect, useRef } from 'react';
import { BrandMark } from '../design-system/BrandMark';
import { ThemeButton } from '../design-system/ThemeButton';
import { paths } from '../navigation/routes';

export function SiteHeader({ atIndex }: { atIndex: boolean }) {
  const header = useRef<HTMLElement>(null);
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
  return (
    <header ref={header} className="site-header">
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

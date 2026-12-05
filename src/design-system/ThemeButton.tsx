import { useEffect, useState, useSyncExternalStore } from 'react';
import { brandAsset } from './BrandMark';

export type Theme = 'light' | 'dark';
export type Appearance = Theme | 'system';

function storedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem('observatorio-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // La preferencia del sistema sigue disponible sin almacenamiento.
  }
  return null;
}

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function subscribeTheme(listener: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

export function useAppearance() {
  const [selection, selectTheme] = useState(storedTheme);
  const preference = useSyncExternalStore(subscribeTheme, systemTheme);
  const theme = selection ?? preference;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171f22' : '#f5f6f1');
    document.getElementById('brand-favicon')?.setAttribute('href', brandAsset(selection ? `logo-${selection}.svg` : 'favicon.svg'));
  }, [theme, selection]);

  function choose(next: Appearance) {
    selectTheme(next === 'system' ? null : next);
    try {
      if (next === 'system') localStorage.removeItem('observatorio-theme');
      else localStorage.setItem('observatorio-theme', next);
    } catch {
      // La selección permanece disponible durante la sesión.
    }
  }
  return { theme, selection: selection ?? 'system', choose };
}

export function ThemeButton({ theme, choose }: { theme: Theme; choose: (value: Appearance) => void }) {
  return <button className="theme-button header-icon-button" type="button" aria-label="Modo oscuro" aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Modo oscuro activo · Cambiar a modo claro' : 'Modo claro activo · Cambiar a modo oscuro'} onClick={() => choose(theme === 'dark' ? 'light' : 'dark')}>
    <svg data-theme-icon={theme === 'dark' ? 'moon' : 'sun'} viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {theme === 'light' ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></> : <path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z"/>}
    </svg>
  </button>;
}

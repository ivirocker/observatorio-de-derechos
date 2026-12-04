import { useEffect, useState, useSyncExternalStore } from 'react';
import { brandAsset } from './BrandMark';

type Theme = 'light' | 'dark';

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

export function ThemeButton() {
  const [selection, selectTheme] = useState(storedTheme);
  const preference = useSyncExternalStore(subscribeTheme, systemTheme);
  const theme = selection ?? preference;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171f22' : '#f5f6f1');
    document.getElementById('brand-favicon')?.setAttribute('href', brandAsset(selection ? `logo-${selection}.svg` : 'favicon.svg'));
  }, [theme, selection]);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    selectTheme(next);
    try {
      localStorage.setItem('observatorio-theme', next);
    } catch {
      // La selección permanece disponible durante la sesión.
    }
  }

  return <button className="theme-button" type="button" aria-label="Modo oscuro" aria-pressed={theme === 'dark'} onClick={toggle}>
    <span className="theme-icon" aria-hidden="true" /><span className="theme-label">Modo oscuro</span>
  </button>;
}

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

function initialTheme(): Theme {
  try {
    const saved = localStorage.getItem('observatorio-theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // La preferencia del sistema sigue disponible sin almacenamiento.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeButton() {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function toggle() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('observatorio-theme', next);
    } catch {
      // La selección permanece disponible durante la sesión.
    }
  }

  return <button className="theme-button" type="button" aria-pressed={theme === 'dark'} onClick={toggle}>Modo oscuro</button>;
}

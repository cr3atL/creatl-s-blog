import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
import { readPreference, preferenceKey, systemDark, type Mode } from './appearance';

const Appearance = createContext<{ mode: Mode; toggleMode: () => void } | null>(null);

export function useAppearance() {
  const appearance = useContext(Appearance);
  if (!appearance) throw new Error('Missing ThemeProvider');
  return appearance;
}

export default function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState(readPreference);
  const [dark, setDark] = useState(() => window.matchMedia?.(systemDark).matches ?? false);
  const mode = preference ?? (dark ? 'dark' : 'light');

  useLayoutEffect(() => {
    const media = window.matchMedia?.(systemDark);
    const onChange = (event: MediaQueryListEvent) => setDark(event.matches);
    const onStorage = (event: StorageEvent) => {
      if (event.key === preferenceKey || event.key === null) setPreference(readPreference());
    };
    media?.addEventListener('change', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      media?.removeEventListener('change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',
      getComputedStyle(root).getPropertyValue('--blog-paper').trim());
  }, [mode]);

  function toggleMode() {
    const next = mode === 'dark' ? 'light' : 'dark';
    setPreference(next);
    try { localStorage.setItem(preferenceKey, next); } catch { /* Keep the in-memory choice. */ }
  }

  return <Appearance.Provider value={{ mode, toggleMode }}>{children}</Appearance.Provider>;
}

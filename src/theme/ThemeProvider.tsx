import { createContext, useContext, useLayoutEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { readPreference, preferenceKey, systemDark, type Mode } from './appearance';

type ToggleOrigin = Pick<MouseEvent<HTMLElement>, 'currentTarget' | 'clientX' | 'clientY'>;
type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

const Appearance = createContext<{ mode: Mode; toggleMode: (event?: ToggleOrigin) => void } | null>(null);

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

  function commitMode(next: Mode) {
    setPreference(next);
    try { localStorage.setItem(preferenceKey, next); } catch { /* Keep the in-memory choice. */ }
  }

  function toggleMode(event?: ToggleOrigin) {
    const next = mode === 'dark' ? 'light' : 'dark';
    const doc = document as ViewTransitionDocument;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (typeof doc.startViewTransition !== 'function' || reduced) {
      commitMode(next);
      return;
    }

    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : event?.clientX ?? window.innerWidth - 44;
    const y = rect ? rect.top + rect.height / 2 : event?.clientY ?? 36;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty('--theme-wipe-x', `${x}px`);
    root.style.setProperty('--theme-wipe-y', `${y}px`);
    root.style.setProperty('--theme-wipe-r', `${radius}px`);
    root.classList.add('is-theme-wiping');

    let transition: { finished: Promise<void> };
    try {
      transition = doc.startViewTransition(() => {
        flushSync(() => {
          commitMode(next);
        });
        root.dataset.mode = next;
      });
    } catch {
      root.classList.remove('is-theme-wiping');
      commitMode(next);
      return;
    }
    transition.finished.finally(() => {
      root.classList.remove('is-theme-wiping');
    });
  }

  return <Appearance.Provider value={{ mode, toggleMode }}>{children}</Appearance.Provider>;
}

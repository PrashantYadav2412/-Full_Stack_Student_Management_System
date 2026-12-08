import { useCallback, useEffect, useState } from 'react';

function getSystemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStoredTheme() {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyMetaTheme(storedValue) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = storedValue ?? 'light dark';
  }
}

/**
 * Manages a two-state color scheme toggle backed by <meta name="color-scheme"> and localStorage.
 */
export function useTheme() {
  const [stored, setStored] = useState(readStoredTheme);
  const [systemDark, setSystemDark] = useState(getSystemPrefersDark);

  const resolvedTheme = stored ?? (systemDark ? 'dark' : 'light');

  useEffect(() => {
    applyMetaTheme(stored);
  }, [stored]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMediaChange = (event) => setSystemDark(event.matches);
    mq.addEventListener('change', onMediaChange);

    const onStorage = (event) => {
      if (event.key === 'color-scheme') {
        const next = event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
        setStored(next);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener('change', onMediaChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const currentRendered = stored ?? (systemDark ? 'dark' : 'light');
    const target = currentRendered === 'dark' ? 'light' : 'dark';
    const systemPreference = systemDark ? 'dark' : 'light';

    if (target === systemPreference) {
      try {
        localStorage.removeItem('color-scheme');
      } catch {
        // Ignore storage restrictions
      }
      setStored(null);
    } else {
      try {
        localStorage.setItem('color-scheme', target);
      } catch {
        // Ignore storage restrictions
      }
      setStored(target);
    }
  }, [stored, systemDark]);

  return { resolvedTheme, isOverride: stored !== null, toggleTheme };
}

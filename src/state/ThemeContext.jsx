import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { KEYS, load, save } from '../lib/storage.js';

const ThemeContext = createContext(null);

const systemDark = () => typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

// theme: 'light' | 'dark' | null (null = follow the system). resolved is always 'light' or 'dark'.
export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => load(KEYS.theme, null));
  const [sysDark, setSysDark] = useState(systemDark);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const fn = (e) => setSysDark(e.matches);
    mq.addEventListener?.('change', fn);
    return () => mq.removeEventListener?.('change', fn);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.setAttribute('data-theme', theme); else root.removeAttribute('data-theme');
  }, [theme]);
  const resolved = theme || (sysDark ? 'dark' : 'light');
  const setTheme = useCallback((t) => { setThemeState(t); save(KEYS.theme, t); }, []);
  const toggleTheme = useCallback(() => setTheme(resolved === 'dark' ? 'light' : 'dark'), [resolved, setTheme]);
  const value = useMemo(() => ({ theme, resolved, setTheme, toggleTheme }), [theme, resolved, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
export const useTheme = () => useContext(ThemeContext);

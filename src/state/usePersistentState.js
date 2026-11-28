import { useEffect, useRef, useState } from 'react';
import { load, save } from '../lib/storage.js';

const MISSING = Symbol('missing');

// useState that mirrors to localStorage (key) and syncs across tabs.
export function usePersistentState(key, initial) {
  const [value, setValue] = useState(() => {
    const stored = load(key, MISSING);
    return stored === MISSING || stored === null ? (typeof initial === 'function' ? initial() : initial) : stored;
  });
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    save(key, value);
  }, [key, value]);
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key && e.newValue != null) { try { setValue(JSON.parse(e.newValue)); } catch { /* ignore */ } }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);
  return [value, setValue];
}

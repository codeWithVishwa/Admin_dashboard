import { useEffect, useRef } from 'react';

// Runs `fn`:
// - once on mount
// - whenever deps change
// - when window gains focus
// - on an interval (optional)
export function useAutoRefresh(fn, deps = [], { intervalMs = 0 } = {}) {
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    fnRef.current?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    const onFocus = () => fnRef.current?.();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  useEffect(() => {
    if (!intervalMs || intervalMs < 1) return;
    const id = window.setInterval(() => fnRef.current?.(), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
}

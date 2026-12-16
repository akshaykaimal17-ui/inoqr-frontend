import { useEffect, useRef, useState } from "react";

export function useDebouncedValue<T>(value: T, delay = 450): { value: T; debouncing: boolean } {
  const [debounced, setDebounced] = useState(value);
  const [debouncing, setDebouncing] = useState(false);
  const mounted = useRef(false);

  useEffect(() => {
    // The initial value is already settled — don't show a loading beat on
    // first render (or when a page is reopened from history).
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    setDebouncing(true);
    const t = window.setTimeout(() => {
      setDebounced(value);
      setDebouncing(false);
    }, delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);

  return { value: debounced, debouncing };
}

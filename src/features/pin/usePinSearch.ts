import { useEffect, useState } from "react";

export function usePinSearch(value: string) {
  const [query, setQuery] = useState(() => value.trim());
  useEffect(() => {
    const timeout = window.setTimeout(() => setQuery(value.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [value]);
  return query;
}

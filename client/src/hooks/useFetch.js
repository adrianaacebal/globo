// =====================================================================================
// useFetch(path, query) -> custom hook that loads JSON from the API.
// Returns { data, error, loading, reload }.
//   - It runs again when the path or any query value changes.
//   - If a newer request starts before the old one ends, the old answer is thrown away
//     (AbortController), so fast typing never shows stale results.
//   - path = null means "do not load anything yet".
// =====================================================================================
import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

export function useFetch(path, query) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });
  const [version, setVersion] = useState(0); // reload() bumps it to fetch again
  const queryKey = JSON.stringify(query ?? {}); // compare the query by value, not by object identity

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api(path, { query: JSON.parse(queryKey), signal: controller.signal })
      .then((data) => setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (error.name !== "AbortError") setState({ data: null, error, loading: false });
      });
    return () => controller.abort();
  }, [path, queryKey, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}

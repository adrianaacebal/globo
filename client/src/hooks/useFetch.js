// =====================================================================================
// useFetch(path, query) -> custom hook that loads JSON from the API.
// Returns { data, error, loading, reload }.
//   - It runs again when the path or any query value changes.
//   - If a newer request starts before the old one ends, the old answer is thrown away
//     (AbortController), so fast typing never shows stale results.
//   - path = null means "do not load anything yet".
// Every request has a key (path + query + reload count). The stored result remembers the
// key it answers, so `loading` is derived during render (result is for an older key) and
// the effect only sets state when the server answers, never synchronously.
// =====================================================================================
import { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";

export function useFetch(path, query) {
  const [version, setVersion] = useState(0); // reload() bumps it to fetch again
  const queryKey = JSON.stringify(query ?? {}); // compare the query by value, not by object identity
  const key = path ? `${path}|${queryKey}|${version}` : null;
  const [result, setResult] = useState({ key: null, data: null, error: null });

  useEffect(() => {
    if (!path) return undefined;
    const controller = new AbortController();
    api(path, { query: JSON.parse(queryKey), signal: controller.signal })
      .then((data) => setResult({ key, data, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setResult({ key, data: null, error });
      });
    return () => controller.abort();
  }, [key, path, queryKey]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const loading = key !== null && result.key !== key; // the answer we hold is not for this request
  return { data: result.data, error: loading ? null : result.error, loading, reload };
}

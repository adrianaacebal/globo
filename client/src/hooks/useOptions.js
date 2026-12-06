// useOptions() -> the fixed lists of GET /api/options (brands, areas, statuses...), used to
// fill every <select>. They never change while the app is open, so they are fetched once and
// shared by every component (the promise is cached at module level).
import { useEffect, useState } from "react";
import { api } from "../api.js";

let cached = null; // the data once loaded
let pending = null; // the request in flight

export function useOptions() {
  const [options, setOptions] = useState(cached);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cached) return;
    pending ??= api("/api/options").then((data) => (cached = data));
    pending.then(setOptions).catch((err) => {
      pending = null;
      setError(err);
    });
  }, []);

  return { options, error };
}

// Label of a value in one of the lists: labelOf(options, "brands", "mcdonalds") -> "McDonald's"
export function labelOf(options, list, value) {
  return options?.[list]?.find((o) => o.value === value)?.label ?? value;
}

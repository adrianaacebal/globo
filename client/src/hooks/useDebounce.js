// useDebounce(value, ms) -> the same value, but only after it stopped changing for `ms`.
// The filters use it so the server is not asked once per key typed (Practice 1 did this
// with setTimeout by hand).
import { useEffect, useState } from "react";

export function useDebounce(value, ms = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

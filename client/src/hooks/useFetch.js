// =====================================================================================
<<<<<<< HEAD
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
=======
// useFetch(path)  ->  hook propio que carga datos de la API.
// =====================================================================================
// Junta el patron que repetia cada pagina (tres estados + un efecto con la limpieza ignore):
//   const { data, loading, error, reload } = useFetch("/restaurants?area=Centro");
//   data    -> el JSON de la respuesta (null mientras carga o si falla)
//   loading -> true mientras espera la respuesta
//   error   -> el ApiError si fallo (error.message, error.status, error.fieldErrors)
//   reload  -> vuelve a pedir la misma ruta (p. ej. despues de guardar un cambio)
// Si path es null no pide nada (sirve para esperar a tener un dato antes de cargar).
// El efecto depende de path: cuando cambia (otro filtro, otro id), se pide de nuevo, y la
// limpieza (ignore) descarta la respuesta de la peticion anterior si llega tarde.
// =====================================================================================
import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api.js";

export default function useFetch(path) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(path !== null);
  const [error, setError] = useState(null);
  // Cambia en cada reload() para que el efecto se vuelva a ejecutar con el mismo path
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let ignore = false;
    setLoading(true);
    setError(null);
    apiRequest("GET", path)
      .then((result) => {
        if (!ignore) setData(result);
      })
      .catch((err) => {
        if (!ignore) {
          setError(err);
          setData(null);
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [path, version]);

  // useCallback: la misma funcion en cada render, para poder pasarla a otros componentes
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, loading, error, reload };
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
}

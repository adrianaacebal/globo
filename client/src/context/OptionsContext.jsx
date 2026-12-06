// =====================================================================================
// OptionsContext  ->  las listas fijas de GET /api/options (marcas, zonas, tipos, estados...)
// =====================================================================================
// Se piden UNA vez al abrir la app y las comparte con todos los <select>, sin props.
//   const options = useOptions();   // null mientras cargan
//   options.brands -> [{ value: "burgerking", label: "Burger King" }, ...]
// =====================================================================================
import { createContext, useContext } from "react";
import useFetch from "../hooks/useFetch.js";

const OptionsContext = createContext(undefined);

export function OptionsProvider({ children }) {
  const { data } = useFetch("/options");
  return <OptionsContext.Provider value={data}>{children}</OptionsContext.Provider>;
}

export function useOptions() {
  const options = useContext(OptionsContext);
  if (options === undefined) throw new Error("useOptions must be used inside <OptionsProvider>");
  return options;
}

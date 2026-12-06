// =====================================================================================
// AuthContext  ->  quien ha entrado, compartido con toda la app sin pasar props.
// =====================================================================================
// AuthProvider guarda el usuario en su estado y pone en el contexto:
//   user      -> { id, name, email, role } o null si nadie ha entrado
//   checking  -> true mientras comprueba con el servidor un token guardado de antes
//   welcome   -> el codigo de bienvenida que da el registro ({ discountCode, discountPercent })
//   login(email, password), signup(name, email, password), logout()
// El token se guarda en localStorage (api.js), asi que recargar la pagina no cierra la sesion.
// =====================================================================================
import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { apiRequest, getToken, setToken, setUnauthorizedHandler } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Si hay un token guardado, hay que preguntar al servidor si sigue valido
  const [checking, setChecking] = useState(() => Boolean(getToken()));
  const [welcome, setWelcome] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  function logout() {
    setToken(null);
    setUser(null);
    setWelcome(null);
  }

  // Al abrir la app: si hay un token guardado, GET /api/auth/me dice de quien es
  useEffect(() => {
    if (!getToken()) return;
    let ignore = false;
    apiRequest("GET", "/auth/me")
      .then((me) => {
        if (!ignore) setUser(me);
      })
      .catch(() => {
        // token caducado o no valido: se olvida
        if (!ignore) setToken(null);
      })
      .finally(() => {
        if (!ignore) setChecking(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  // Si el servidor dice 401 en mitad de la sesion (el token ha caducado), se cierra la
  // sesion y se manda al login, recordando a donde iba.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      navigate("/login", { replace: true, state: { from: location, expired: true } });
    });
  }, [navigate, location]);

  async function login(email, password) {
    const data = await apiRequest("POST", "/auth/login", { email, password });
    setToken(data.token);
    setUser(data.user);
    setWelcome(data.discountCode ? { discountCode: data.discountCode, discountPercent: data.discountPercent } : null);
    return data.user;
  }

  async function signup(name, email, password) {
    const data = await apiRequest("POST", "/auth/signup", { name, email, password });
    setToken(data.token);
    setUser(data.user);
    setWelcome({ discountCode: data.discountCode, discountPercent: data.discountPercent });
    return data.user;
  }

  return (
    <AuthContext.Provider value={{ user, checking, welcome, login, signup, logout }}>{children}</AuthContext.Provider>
  );
}

// Hook para leer el contexto. Falla con un mensaje claro si falta el AuthProvider.
export function useAuth() {
  const auth = useContext(AuthContext);
  if (auth === null) throw new Error("useAuth must be used inside <AuthProvider>");
  return auth;
}

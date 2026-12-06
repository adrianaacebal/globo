// =====================================================================================
<<<<<<< HEAD
// AuthContext -> shares the logged-in user, login(), signup() and logout() with the header,
// the forms and the protected pages (useContext), without passing props through every level.
// The token lives in localStorage (see api.js) so a reload keeps you logged in; on start we
// ask /api/auth/me who the token belongs to.
// =====================================================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setExpiredTokenHandler, tokenStore } from "../api.js";
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
<<<<<<< HEAD
  const [checking, setChecking] = useState(Boolean(tokenStore.get())); // true while /me is pending
  const [notice, setNotice] = useState(""); // e.g. "Your session has expired"

  const logout = useCallback((message = "") => {
    tokenStore.clear();
    setUser(null);
    setNotice(message);
  }, []);

  // If any request answers 401 while we had a token, the session is over.
  useEffect(() => {
    setExpiredTokenHandler(() => logout("Your session has expired. Please log in again."));
  }, [logout]);

  const refreshUser = useCallback(async () => {
    if (!tokenStore.get()) return;
    try {
      setUser(await api("/api/auth/me"));
    } catch {
      tokenStore.clear();
      setUser(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const start = useCallback(({ token, user }) => {
    tokenStore.set(token);
    setUser(user);
    setNotice("");
    return user;
  }, []);

  const login = useCallback(
    async (email, password) => start(await api("/api/auth/login", { method: "POST", body: { email, password } })),
    [start]
  );

  const signup = useCallback(
    async (name, email, password) => start(await api("/api/auth/signup", { method: "POST", body: { name, email, password } })),
    [start]
  );

  const value = useMemo(
    () => ({ user, isAdmin: user?.role === "admin", checking, notice, login, signup, logout, refreshUser }),
    [user, checking, notice, login, signup, logout, refreshUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
}

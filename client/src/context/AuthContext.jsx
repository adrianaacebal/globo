// =====================================================================================
// AuthContext -> shares the logged-in user, login(), signup() and logout() with the header,
// the forms and the protected pages (useContext), without passing props through every level.
// The token lives in localStorage (see api.js) so a reload keeps you logged in; on start we
// ask /api/auth/me who the token belongs to.
// =====================================================================================
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, onTokenExpired, tokenStore } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(tokenStore.get())); // true while /me is pending
  const [notice, setNotice] = useState(""); // e.g. "Your session has expired"

  const logout = useCallback((message = "") => {
    tokenStore.clear();
    setUser(null);
    setNotice(message);
  }, []);

  // If any request answers 401 while we had a token, the session is over.
  useEffect(() => {
    onTokenExpired(() => logout("Your session has expired. Please log in again."));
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

  // On page load, ask the server who the saved token belongs to. State is only set when the
  // answer arrives (no synchronous setState inside the effect).
  useEffect(() => {
    if (!tokenStore.get()) return undefined;
    let current = true;
    api("/api/auth/me")
      .then((me) => current && setUser(me))
      .catch(() => {
        if (!current) return;
        tokenStore.clear();
        setUser(null);
      })
      .finally(() => current && setChecking(false));
    return () => {
      current = false;
    };
  }, []);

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
}

// Protected: solo deja ver su contenido a quien ha entrado. Al resto lo manda a /login
// (replace: el login sustituye a esta pagina en el historial) y recuerda a donde iba
// (state.from), para volver ahi despues de entrar.
// Es una ayuda para el usuario, no seguridad: lo que protege los datos es la API (401/403).
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Protected({ children }) {
  const { user, checking } = useAuth();
  const location = useLocation();
  // Mientras se comprueba un token guardado, todavia no sabemos si hay sesion
  if (checking) return <p>Checking your session…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

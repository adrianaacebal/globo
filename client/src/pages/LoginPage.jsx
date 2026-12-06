// LoginPage: formulario de login (POST /api/auth/login).
// Errores: 400 -> debajo de cada campo · 401 -> mensaje general (email o contrasena mal).
// Al entrar vuelve a la pagina protegida de la que venia (state.from) o a la cuenta.
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // el navegador no debe enviar el formulario ni recargar
    setSending(true);
    setError(null);
    setFieldErrors({});
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname ?? "/account", { replace: true });
    } catch (err) {
      setFieldErrors(err.fieldErrors ?? {});
      if (!Object.keys(err.fieldErrors ?? {}).length) setError(err.message);
      setSending(false);
    }
  }

  return (
    <section>
      <h1>Log in</h1>
      {/* Si la sesion caduco, el AuthProvider manda aqui con expired: true */}
      {location.state?.expired && <p className="login-error">Your session has expired. Please log in again.</p>}
      <form className="login-box" onSubmit={handleSubmit} noValidate>
        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email}
        />
        <FormField
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />
        {/* Error general (401: email o contrasena incorrectos, o el servidor no responde) */}
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={sending}>
          {sending ? "Logging in…" : "Log in"}
        </button>
        <p className="login-note">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </section>
  );
}

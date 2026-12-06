// SignupPage: formulario de registro (POST /api/auth/signup).
// Errores: 400 -> debajo de cada campo (name, email, password) · 409 -> el email ya tiene cuenta.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import FormField from "../components/FormField.jsx";

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    setFieldErrors({});
    try {
      await signup(name, email, password);
      navigate("/account", { replace: true });
    } catch (err) {
      setFieldErrors(err.fieldErrors ?? {});
      if (!Object.keys(err.fieldErrors ?? {}).length) setError(err.message);
      setSending(false);
    }
  }

  return (
    <section>
      <h1>Sign up</h1>
      <form className="login-box" onSubmit={handleSubmit} noValidate>
        <FormField
          id="name"
          label="Name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
        />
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
          label="Password (at least 6 characters)"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
        />
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={sending}>
          {sending ? "Creating your account…" : "Create account"}
        </button>
        <p className="login-note">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </section>
  );
}

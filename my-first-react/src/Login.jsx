// Login: a form that logs in with a name. There is no password and no
// server yet: the real login, with a password and a token, is part of
// Practice 2.

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.js";

export default function Login() {
  const [name, setName] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleSubmit(e) {
    e.preventDefault(); // the browser must not send the form and reload
    login(name);
    navigate(location.state?.from?.pathname ?? "/", { replace: true });
  }

  return (
    <section>
      <h2>Log in</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Your name</label>{" "}
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} />{" "}
        <button type="submit" disabled={!name}>
          Log in
        </button>
      </form>
    </section>
  );
}

// Layout: cabecera, menu lateral y pie de GLOBO (los de la plantilla de la marca),
// iguales en todas las paginas. La pagina de cada direccion se dibuja en el <Outlet />.
import { startTransition } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Ir a Home y cerrar la sesion tienen que pasar a la vez. React Router hace la navegacion
  // como "transicion" (con menos prioridad); si logout() fuera normal, React pintaria antes
  // la pagina protegida sin usuario y esta mandaria al login. startTransition los junta.
  function handleLogout() {
    startTransition(() => {
      navigate("/");
      logout();
    });
  }

  return (
    <>
      {/* Guarda si el menu esta abierto (marcado) o cerrado (sin marcar) */}
      <input type="checkbox" id="menu-toggle" className="menu-toggle" defaultChecked />

      <header>
        <img className="logo-img" src="/images/image.png" alt="Globo logo" />
        <p className="logo">
          <span className="l1">G</span>
          <span className="l2">L</span>
          <span className="l3">O</span>
          <span className="l4">B</span>
          <span className="l5">O</span>
        </p>
        <label className="menu-btn" htmlFor="menu-toggle">
          ☰
        </label>
      </header>

      <div className="layout">
        <nav className="sidebar">
          <p className="sidebar-title">Menu</p>
          <ul>
            <li>
              <NavLink to="/" end>
                <span className="nav-icon">🏠</span>Home
              </NavLink>
            </li>
            {/* Estado de la sesion: quien ha entrado y el boton de salir, o los enlaces para entrar */}
            {user ? (
              <>
                <li>
                  <NavLink to="/account">
                    <span className="nav-icon">👤</span>Hello, {user.name}
                  </NavLink>
                </li>
                <li>
                  <button type="button" className="link-button" onClick={handleLogout}>
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <NavLink to="/login">
                    <span className="nav-icon">👤</span>Log in
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/signup">
                    <span className="nav-icon">✨</span>Sign up
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </nav>

        <main>
          <Outlet />
        </main>
      </div>

      <footer>
        <p>Made by: Maria Cuadrado and Adriana Acebal</p>
        <p>&copy; 2026 GLOBO. All rights reserved.</p>
      </footer>
    </>
  );
}

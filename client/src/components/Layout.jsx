// Layout: cabecera, menu lateral y pie de GLOBO (los de la plantilla de la marca),
// iguales en todas las paginas. La pagina de cada direccion se dibuja en el <Outlet />.
// El menu solo ensena lo que el usuario puede usar: las paginas de gestion, a los admins.
import { startTransition } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Paginas de gestion (solo admins): direccion, icono y texto
const MANAGE = [
  ["restaurants", "🏪", "Manage restaurants"],
  ["dishes", "🍽️", "Manage dishes"],
  ["riders", "🛵", "Manage riders"],
  ["coupons", "🏷️", "Manage coupons"],
  ["orders", "🧾", "Manage orders"],
  ["complaints", "📋", "Manage complaints"],
  ["messages", "💬", "Manage messages"],
];

function Item({ to, icon, children, end }) {
  return (
    <li>
      <NavLink to={to} end={end}>
        <span className="nav-icon">{icon}</span>
        {children}
      </NavLink>
    </li>
  );
}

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
            <Item to="/" icon="🏠" end>
              Home
            </Item>
            {/* Estado de la sesion: quien ha entrado y el boton de salir, o los enlaces para entrar */}
            {user ? (
              <>
                <Item to="/account" icon="👤">
                  Hello, {user.name}
                </Item>
                <li>
                  <button type="button" className="link-button" onClick={handleLogout}>
                    Log out
                  </button>
                </li>
              </>
            ) : (
              <>
                <Item to="/login" icon="👤">
                  Log in
                </Item>
                <Item to="/signup" icon="✨">
                  Sign up
                </Item>
              </>
            )}
            <Item to="/order" icon="✉️">
              Order online
            </Item>
            <Item to="/search" icon="📍">
              Search for restaurants
            </Item>
            <Item to="/reviews" icon="⭐">
              Reviews
            </Item>
            {user?.role === "admin" &&
              MANAGE.map(([path, icon, text]) => (
                <Item key={path} to={`/manage/${path}`} icon={icon}>
                  {text}
                </Item>
              ))}
            <Item to="/report" icon="⚠️">
              Report a problem
            </Item>
          </ul>
        </nav>

        <main>
          <Outlet />
        </main>
      </div>

      <footer>
        <p>Made by: Maria Cuadrado and Adriana Acebal</p>
        <p>&copy; 2026 GLOBO. All rights reserved.</p>
        <Link to="/contact">Contact us</Link>
      </footer>
    </>
  );
}

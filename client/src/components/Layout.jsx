<<<<<<< HEAD
// Layout shared by every page: header (with the logged-in state), side menu and footer.
// The structure is the same as the Practice 1 pages, because styles.css relies on it:
// the hidden checkbox #menu-toggle, <header> and .layout must be siblings for the
// "Hide menu / Show menu" button to work without JavaScript.
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const PUBLIC_LINKS = [
  { to: "/", icon: "🏠", label: "Home" },
  { to: "/order", icon: "✉️", label: "Order online" },
  { to: "/search", icon: "📍", label: "Search for restaurants" },
  { to: "/reviews", icon: "⭐", label: "Reviews" },
];

// Only admins see (and can use) these pages.
const ADMIN_LINKS = [
  { to: "/restaurants", icon: "🏪", label: "Manage restaurants" },
  { to: "/dishes", icon: "🍽️", label: "Manage dishes" },
  { to: "/riders", icon: "🛵", label: "Manage riders" },
  { to: "/coupons", icon: "🏷️", label: "Manage coupons" },
  { to: "/orders", icon: "🧾", label: "Manage orders" },
  { to: "/complaints", icon: "📋", label: "Manage complaints" },
  { to: "/messages", icon: "💬", label: "Manage messages" },
];

function UserBadge() {
  const { user, logout } = useAuth();
  if (!user) {
    return (
      <Link className="user-badge" to="/login">
        👤 Log in
      </Link>
    );
  }
  return (
    <div className="user-badge" aria-live="polite">
      <Link to="/login" title="My account and orders">
        👤 {user.name}
      </Link>
      {user.role === "admin" && <span className="role-tag">admin</span>}
      <button type="button" onClick={() => logout()}>
        Log out
      </button>
    </div>
  );
}

function NavItem({ to, icon, label }) {
  return (
    <li>
      <NavLink to={to} end={to === "/"}>
        <span className="nav-icon">{icon}</span>
        {label}
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      </NavLink>
    </li>
  );
}

export default function Layout() {
<<<<<<< HEAD
  const { user, isAdmin } = useAuth();
  return (
    <>
      <input type="checkbox" id="menu-toggle" className="menu-toggle" defaultChecked />
      <header>
        <img className="logo-img" src="/images/image.png" alt="Globo logo" width="59" height="60" />
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
        <p className="logo">
          <span className="l1">G</span>
          <span className="l2">L</span>
          <span className="l3">O</span>
          <span className="l4">B</span>
          <span className="l5">O</span>
        </p>
<<<<<<< HEAD
        <UserBadge />
=======
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
        <label className="menu-btn" htmlFor="menu-toggle">
          ☰
        </label>
      </header>

      <div className="layout">
        <nav className="sidebar">
          <p className="sidebar-title">Menu</p>
          <ul>
<<<<<<< HEAD
            <NavItem to="/login" icon="👤" label={user ? "My account" : "Login / Sign up"} />
            {PUBLIC_LINKS.map((link) => (
              <NavItem key={link.to} {...link} />
            ))}
            {isAdmin && ADMIN_LINKS.map((link) => <NavItem key={link.to} {...link} />)}
            <NavItem to="/complaint" icon="⚠️" label="Report a problem" />
            <NavItem to="/contact" icon="📞" label="Contact us" />
          </ul>
        </nav>
        <Outlet />
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      </div>

      <footer>
        <p>Made by: Maria Cuadrado and Adriana Acebal</p>
        <p>&copy; 2026 GLOBO. All rights reserved.</p>
<<<<<<< HEAD
        <p>
          <Link to="/">Back to homepage</Link> · <Link to="/contact">Contact us</Link> ·{" "}
          <a href="https://www.instagram.com/" title="Opens Instagram, an external website">
            Follow us on Instagram
          </a>
        </p>
=======
        <Link to="/contact">Contact us</Link>
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      </footer>
    </>
  );
}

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
      </NavLink>
    </li>
  );
}

export default function Layout() {
  const { user, isAdmin } = useAuth();
  return (
    <>
      <input type="checkbox" id="menu-toggle" className="menu-toggle" defaultChecked />
      <header>
        <img className="logo-img" src="/images/image.png" alt="Globo logo" width="59" height="60" />
        <p className="logo">
          <span className="l1">G</span>
          <span className="l2">L</span>
          <span className="l3">O</span>
          <span className="l4">B</span>
          <span className="l5">O</span>
        </p>
        <UserBadge />
        <label className="menu-btn" htmlFor="menu-toggle">
          ☰
        </label>
      </header>

      <div className="layout">
        <nav className="sidebar">
          <p className="sidebar-title">Menu</p>
          <ul>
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
      </div>

      <footer>
        <p>Made by: Maria Cuadrado and Adriana Acebal</p>
        <p>&copy; 2026 GLOBO. All rights reserved.</p>
        <p>
          <Link to="/">Back to homepage</Link> · <Link to="/contact">Contact us</Link> ·{" "}
          <a href="https://www.instagram.com/" title="Opens Instagram, an external website">
            Follow us on Instagram
          </a>
        </p>
      </footer>
    </>
  );
}

// Layout: the frame around every page. It stays on screen while the page
// inside it changes.

import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext.js";

export default function Layout() {
  // Step 9: an effect that says when Layout appears and disappears
  // Steps 15 to 17: read who is logged in
  const { user, logout } = useAuth();

  return (
    <>
      <nav>
        <NavLink to="/">Home</NavLink>{" "}
        <NavLink to="/users">Users</NavLink>{" "}
        {user ? (
          <>
            Hello, {user.name} <button onClick={logout}>Log out</button>
          </>
        ) : (
          <NavLink to="/login">Log in</NavLink>
        )}
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}

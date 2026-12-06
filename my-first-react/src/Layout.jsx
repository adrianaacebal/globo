// Layout: the frame of every page. It stays on screen while the page inside changes.

// Router lab, Step 8: Outlet is the hole where the page of the current address goes.
import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  // Router lab, Step 9: the "Layout appears / disappears" effect was used to see
  // that Layout never leaves the screen when the page changes, then deleted.
  return (
    <>
      {/* Router lab, Steps 4, 5 and 7: NavLink adds class="active" to the current page's link. */}
      <nav>
        <NavLink to="/">Home</NavLink>{" "}
        <NavLink to="/users">Users</NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </>
  );
}

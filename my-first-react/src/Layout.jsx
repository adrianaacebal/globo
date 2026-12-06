// Layout: the frame around every page. It stays on screen while the page
// inside it changes.

// Step 8: Outlet is the hole where the page of the current address goes.
import { NavLink, Outlet } from "react-router-dom";

export default function Layout() {
  // Step 9: the "Layout appears / disappears" effect showed that Layout never
  // leaves the screen when the page changes. It was then deleted.
  // Steps 15 to 17: read who is logged in

  return (
    <>
      {/* Step 7: the <nav> of App.jsx. Step 5: NavLink adds class="active" to the current page. */}
      <nav>
        <NavLink to="/">Home</NavLink>{" "}
        <NavLink to="/users">Users</NavLink>
      </nav>
      <main>
        {/* Step 8: the page of the current address */}
        <Outlet />
      </main>
    </>
  );
}

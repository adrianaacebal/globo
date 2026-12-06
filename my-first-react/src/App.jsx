// App: chooses which page to show for the address in the browser.

// Step 7: NavLink moved to Layout, so only Route and Routes are imported here.
import { Route, Routes } from "react-router-dom";
import Home from "./Home.jsx";
import UserList from "./UserList.jsx";
import Layout from "./Layout.jsx";

export default function App() {
  return (
    // Step 7: nested routes. The pages are children of the layout route "/";
    // the <nav> and the <main> now live in Layout.
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* index: the child shown at the parent's own address, "/". */}
        <Route index element={<Home />} />
        {/* No "/" at the start: "users" inside "/" means "/users". */}
        <Route path="users" element={<UserList />} />
        {/* Step 6: "*" matches any address that no other route matches. */}
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}

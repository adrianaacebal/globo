// App: decides which page to show for each address (Router lab).

// Router lab, Step 3: Routes and Route; Step 7: NavLink moved to Layout.
import { Routes, Route } from "react-router-dom";
// Router lab, Step 7: the frame that stays on screen.
import Layout from "./Layout.jsx";
import Home from "./Home.jsx";
import UserList from "./UserList.jsx";

export default function App() {
  return (
    // Router lab, Step 7: nested routes. The pages are children of the layout route "/".
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* index: the child shown at the parent's own address, "/". */}
        <Route index element={<Home />} />
        {/* No "/" at the start: "users" inside "/" means "/users". */}
        <Route path="users" element={<UserList />} />
        {/* Router lab, Step 6: "*" matches any address that no other route matches. */}
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}

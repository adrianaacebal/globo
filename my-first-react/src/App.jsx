// App: chooses which page to show for the address in the browser.

import { Route, Routes } from "react-router-dom";
import Home from "./Home.jsx";
import UserList from "./UserList.jsx";
import Layout from "./Layout.jsx";
import UserDetail from "./UserDetail.jsx";
import Login from "./Login.jsx";
import Protected from "./Protected.jsx";
import ItemPage from "./ItemPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="users" element={<UserList />} />
        <Route
          path="users/:id"
          element={
            <Protected>
              <UserDetail />
            </Protected>
          }
        />
        <Route
          path="list/:id"
          element={
            <Protected>
              <ItemPage />
            </Protected>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}

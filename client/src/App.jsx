// App: que pagina se dibuja para cada direccion. Todas van dentro de Layout.
// Equivalencias con public/ de la Practica 1:
//   index.html -> /            login.html -> /login, /signup, /account   order.html -> /order
//   search.html -> /search     burgers/pizza/sushi/vegan.html -> /menu/:brand
//   complaint.html -> /report  contact.html -> /contact   reviews.html -> /reviews
//   restaurants.html, dishes.html, riders.html... -> /manage/restaurants, /manage/dishes...
import { Route, Routes, useParams } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Protected from "./components/Protected.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import OrderPage from "./pages/OrderPage.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import MenuPage from "./pages/MenuPage.jsx";
import ComplaintPage from "./pages/ComplaintPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import ResourcePage from "./pages/ResourcePage.jsx";
import { RESOURCES } from "./resources.js";

// /manage/:resource -> la pagina de gestion de ese recurso. key hace que al pasar de un
// recurso a otro React cree una pagina nueva (con sus filtros y su formulario vacios).
function ManagePage() {
  const { resource } = useParams();
  const config = RESOURCES[resource];
  if (!config || resource === "reviews") return <p>Page not found.</p>;
  return <ResourcePage key={resource} config={config} />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
        <Route path="account" element={<Protected><AccountPage /></Protected>} />
        <Route path="order" element={<Protected><OrderPage /></Protected>} />
        <Route path="search" element={<SearchPage />} />
        <Route path="menu/:brand" element={<MenuPage />} />
        <Route path="report" element={<ComplaintPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="reviews" element={<ResourcePage config={RESOURCES.reviews} />} />
        <Route path="manage/:resource" element={<ManagePage />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Route>
    </Routes>
  );
}

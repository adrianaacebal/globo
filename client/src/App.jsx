<<<<<<< HEAD
// The pages of the app. Each Practice 1 page (public/*.html) is now a route here.
import { Link, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Complaint from "./pages/Complaint.jsx";
import Contact from "./pages/Contact.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import MenuPage from "./pages/MenuPage.jsx";
import Order from "./pages/Order.jsx";
import Search from "./pages/Search.jsx";
import ComplaintsPage from "./pages/admin/ComplaintsPage.jsx";
import CouponsPage from "./pages/admin/CouponsPage.jsx";
import DishesPage from "./pages/admin/DishesPage.jsx";
import MessagesPage from "./pages/admin/MessagesPage.jsx";
import OrdersPage from "./pages/admin/OrdersPage.jsx";
import RestaurantsPage from "./pages/admin/RestaurantsPage.jsx";
import ReviewsPage from "./pages/admin/ReviewsPage.jsx";
import RidersPage from "./pages/admin/RidersPage.jsx";

function NotFound() {
  return (
    <main>
      <section>
        <h1>Page not found</h1>
        <p>
          That page does not exist. <Link to="/">Back to home</Link>.
        </p>
      </section>
    </main>
  );
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
}

export default function App() {
  return (
    <Routes>
<<<<<<< HEAD
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="order" element={<Order />} />
        <Route path="search" element={<Search />} />
        <Route path="burgers" element={<MenuPage key="burgerking" brand="burgerking" />} />
        <Route path="pizza" element={<MenuPage key="telepizza" brand="telepizza" />} />
        <Route path="sushi" element={<MenuPage key="sushita" brand="sushita" />} />
        <Route path="vegan" element={<MenuPage key="honestgreens" brand="honestgreens" />} />
        <Route path="contact" element={<Contact />} />
        <Route path="complaint" element={<Complaint />} />
        <Route path="reviews" element={<ReviewsPage />} />
        <Route path="restaurants" element={<RestaurantsPage />} />
        <Route path="dishes" element={<DishesPage />} />
        <Route path="riders" element={<RidersPage />} />
        <Route path="coupons" element={<CouponsPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="complaints" element={<ComplaintsPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="*" element={<NotFound />} />
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      </Route>
    </Routes>
  );
}

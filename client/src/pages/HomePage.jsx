// HomePage: portada provisional de la app de React. Las demas paginas de public/
// (restaurantes, platos, pedidos...) se pasan a React en la Parte C.
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function HomePage() {
  const { user } = useAuth();
  return (
    <section>
      <h1>GLOBO</h1>
      <p>Find the best restaurants near you and order online.</p>
      <div className="hero-actions">
        {user ? (
          <Link className="btn btn-primary" to="/account">
            My account
          </Link>
        ) : (
          <>
            <Link className="btn btn-primary" to="/login">
              Log in
            </Link>
            <Link className="btn btn-secondary" to="/signup">
              Sign up
            </Link>
          </>
        )}
      </div>
    </section>
  );
}

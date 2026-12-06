// HomePage: la portada (antes index.html).
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function HomePage() {
  const { user } = useAuth();
  return (
    <div className="home">
      <section className="hero">
        <p className="hero-badge">🚚 Free delivery on your first order</p>
        <h1>Discover your favourite food</h1>
        <p className="hero-text">
          Welcome to Globo. Order delicious meals from the{" "}
          <span title="Restaurants rated 4.5 stars or more by Globo users">best restaurants</span> near you and get them
          delivered to your door. Already know what you want? Go straight to <Link to="/order">the order form</Link>.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/order" title="Choose your dishes and order online">
            Order now
          </Link>
          <Link className="btn btn-secondary" to="/search">
            Find restaurants
          </Link>
        </div>
        <p className="hero-note">
          Sign up and get <em>free delivery</em> on your first order!
        </p>
      </section>

      <section>
        <h2 className="section-title">Featured restaurants</h2>
        <article className="featured-card">
          <img src="/images/burger.jpg" alt="Delicious cheeseburger" width="300" height="200" />
          <div className="featured-body">
            <p className="featured-tag">⭐ Top rated</p>
            <h3>Burger King</h3>
            <p>
              Enjoy <strong>delicious</strong> burgers, fries and refreshing drinks.
            </p>
            <Link className="btn btn-primary" to="/menu/burgerking">
              View menu
            </Link>
          </div>
        </article>
      </section>

      <section>
        <h2 className="section-title">Best sellers</h2>
        <ul className="home-categories">
          <li>
            <Link to="/menu/burgerking">
              <span className="cat-icon">🍔</span>Burgers
            </Link>
          </li>
          <li>
            <Link to="/menu/sushita">
              <span className="cat-icon">🍣</span>Sushi
            </Link>
          </li>
          <li>
            <Link to="/menu/telepizza">
              <span className="cat-icon">🍕</span>Pizza
            </Link>
          </li>
          <li>
            <Link to="/menu/honestgreens">
              <span className="cat-icon">🥗</span>Vegan
            </Link>
          </li>
        </ul>
      </section>

      <section className="near-you">
        <div>
          <h2>Restaurants near you</h2>
          <p>Open the map and see which restaurants deliver to your address.</p>
        </div>
        <Link className="btn btn-primary" to="/search">
          📍 See the map
        </Link>
      </section>

      {/* La oferta de registro solo tiene sentido si todavia no hay sesion */}
      {!user && (
        <aside className="offer">
          <h2>Special offer</h2>
          <p>
            Get <strong>free delivery</strong> on your first order.
          </p>
          <Link className="btn btn-secondary" to="/signup">
            Sign up
          </Link>
        </aside>
      )}
    </div>
  );
}

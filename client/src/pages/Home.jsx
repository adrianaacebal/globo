// Home page (public/index.html converted to JSX: class -> className, <a href> -> <Link to>).
import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="home">
      <section className="hero">
        <p className="hero-badge">🚚 Free delivery on your first order</p>
        <h1>Discover your favourite food</h1>
        <p className="hero-text">
          Welcome to Globo. Order delicious meals from the{" "}
          <span title="Restaurants rated 4.5 stars or more by Globo users">best restaurants</span> near you and get them delivered to your
          door. Already know what you want? Go straight to <Link to="/order">the order form</Link>.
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
            <Link className="btn btn-primary" to="/burgers">
              View menu
            </Link>
          </div>
        </article>
      </section>

      <section>
        <h2 className="section-title"> Best sellers</h2>
        <ul className="home-categories">
          <li>
            <Link to="/burgers">
              <span className="cat-icon">🍔</span>Burgers
            </Link>
          </li>
          <li>
            <Link to="/sushi">
              <span className="cat-icon">🍣</span>Sushi
            </Link>
          </li>
          <li>
            <Link to="/pizza">
              <span className="cat-icon">🍕</span>Pizza
            </Link>
          </li>
          <li>
            <Link to="/vegan">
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

      <aside className="offer">
        <h2>Special offer</h2>
        <p>
          Get <strong>free delivery</strong> on your first order.
        </p>
        <Link className="btn btn-secondary" to="/login">
          Sign up
        </Link>
      </aside>
    </main>
  );
}

// Contact page: the message is saved with POST /api/messages (public).
import { Link } from "react-router-dom";
import SendForm from "../components/SendForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const FIELDS = [
  { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 100, autoComplete: "email" },
  { name: "subject", label: "Subject", type: "select", options: "messageSubjects", required: true, emptyLabel: "Select a subject" },
  { name: "message", label: "Message", type: "textarea", rows: 5, required: true, minLength: 10, maxLength: 1000, placeholder: "At least 10 characters" },
];

export default function Contact() {
  const { user } = useAuth();
  return (
    <main className="home">
      <section>
        <h1>Contact us</h1>
        <p>
          Questions about an order, a restaurant or your account? Our team answers every day from <strong>10:00 to 23:00</strong>.
        </p>
      </section>

      <section>
        <h2 className="section-title">How can we help?</h2>
        <ul className="home-categories">
          <li>
            <a href="mailto:hello@globo.com">
              <span className="cat-icon">✉️</span>hello@globo.com
            </a>
          </li>
          <li>
            <a href="tel:+34910000000">
              <span className="cat-icon">📞</span>+34 910 000 000
            </a>
          </li>
          <li>
            <Link to="/search">
              <span className="cat-icon">📍</span>Find us in Madrid
            </Link>
          </li>
          <li>
            <Link to="/complaint">
              <span className="cat-icon">⚠️</span>Report a problem
            </Link>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="section-title">Send us a message</h2>
        <SendForm
          key={user?.id ?? "guest"}
          fields={FIELDS}
          endpoint="/api/messages"
          idPrefix="message"
          submitLabel="Send message"
          initialValues={user ? { name: user.name, email: user.email } : {}}
          renderSuccess={() => <p>Thanks! We have received your message and will answer soon. ✉️</p>}
        />
      </section>

      <section className="near-you">
        <div>
          <h2>Something wrong with your order?</h2>
          <p>Tell us what happened and we will fix it as soon as possible.</p>
        </div>
        <Link className="btn btn-primary" to="/complaint">
          ⚠️ Report a problem
        </Link>
      </section>

      {!user && (
        <aside className="offer">
          <h2>New to Globo?</h2>
          <p>
            Sign up and get <strong>free delivery</strong> on your first order.
          </p>
          <Link className="btn btn-secondary" to="/login">
            Sign up
          </Link>
        </aside>
      )}

      <section>
        <h2 className="section-title">Ready to order?</h2>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/order">
            Order now
          </Link>
          <Link className="btn btn-secondary" to="/">
            Back to home
          </Link>
        </div>
      </section>
    </main>
  );
}

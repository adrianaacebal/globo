// ContactPage: "Contact us" (antes contact.html). El formulario guarda con POST /api/messages.
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import SendForm from "../components/SendForm.jsx";

export default function ContactPage() {
  const { user } = useAuth();
  return (
    <div className="home">
      <section>
        <h1>Contact us</h1>
        <p>
          Questions about an order, a restaurant or your account? Our team answers every day from{" "}
          <strong>10:00 to 23:00</strong>.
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
            <Link to="/report">
              <span className="cat-icon">⚠️</span>Report a problem
            </Link>
          </li>
        </ul>
      </section>

      <section>
        <h2 className="section-title">Send us a message</h2>
        <SendForm
          endpoint="/messages"
          fields={[
            { name: "name", label: "Name" },
            { name: "email", label: "Email", type: "email" },
            { name: "subject", label: "Subject", type: "select", options: "messageSubjects", placeholder: "Select a subject" },
            { name: "message", label: "Message", type: "textarea", placeholder: "At least 10 characters" },
          ]}
          submitText="Send message"
          success={() => "Thanks! We have received your message and will answer soon. ✉️"}
          againText="Send another message"
        />
      </section>

      <section className="near-you">
        <div>
          <h2>Something wrong with your order?</h2>
          <p>Tell us what happened and we will fix it as soon as possible.</p>
        </div>
        <Link className="btn btn-primary" to="/report">
          ⚠️ Report a problem
        </Link>
      </section>

      {!user && (
        <aside className="offer">
          <h2>New to Globo?</h2>
          <p>
            Sign up and get <strong>free delivery</strong> on your first order.
          </p>
          <Link className="btn btn-secondary" to="/signup">
            Sign up
          </Link>
        </aside>
      )}
    </div>
  );
}

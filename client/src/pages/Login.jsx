// Login and sign-up (Part B). Two forms with an error under each field. Once logged in the
// page shows the user, the welcome discount code, a logout button and the order history
// (GET /api/checkout/orders).
import { useState } from "react";
import { Link } from "react-router-dom";
import { Field } from "../components/FormFields.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useFetch } from "../hooks/useFetch.js";

const LOGIN_FIELDS = [
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email" },
  { name: "password", label: "Password", type: "password", required: true, autoComplete: "current-password" },
];
const SIGNUP_FIELDS = [
  { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 100, autoComplete: "email" },
  { name: "password", label: "Password (8+ characters)", type: "password", required: true, minLength: 8, maxLength: 72, autoComplete: "new-password" },
];

// One small form: shows client checks and the server's 400/401/409 answers.
function AuthForm({ title, fields, idPrefix, submitLabel, onSubmit, note }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ""])));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const local = {};
    for (const f of fields) {
      const v = values[f.name].trim();
      if (!v) local[f.name] = `${f.label.replace(/ \(.*\)/, "")} is required`;
      else if (f.minLength && v.length < f.minLength) local[f.name] = `Must have at least ${f.minLength} characters`;
    }
    setErrors(local);
    setMessage("");
    if (Object.keys(local).length) return;
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
      setMessage(err.errors?.length ? "" : err.message); // 401 "Incorrect email or password"
      setValues((v) => ({ ...v, password: "" }));
      setBusy(false);
    }
  }

  return (
    <form className="login-box" noValidate onSubmit={submit}>
      <h2>{title}</h2>
      {fields.map((f) => (
        <Field
          key={f.name}
          field={f}
          idPrefix={idPrefix}
          value={values[f.name]}
          error={errors[f.name]}
          onChange={(name, value) => setValues((v) => ({ ...v, [name]: value }))}
        />
      ))}
      <p className="login-error" role="alert" hidden={!message}>
        {message}
      </p>
      <button type="submit" disabled={busy}>
        {busy ? "Please wait..." : submitLabel}
      </button>
      {note && <p className="login-note">{note}</p>}
    </form>
  );
}

const euros = (n) => `${Number(n).toFixed(2)} €`;

function OrderHistory() {
  const { data, error, loading } = useFetch("/api/checkout/orders");
  return (
    <div className="login-box">
      <h2>📜 My orders</h2>
      {loading && <p>Loading...</p>}
      {error && <p className="login-error">{error.message}</p>}
      {data && data.length === 0 && (
        <p>
          You haven&apos;t placed any orders yet. <Link to="/order">Make your first order</Link>.
        </p>
      )}
      <ul className="history-list">
        {(data ?? []).map((order) => {
          const date = new Date(order.date).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
          const extras = [];
          if (order.deliveryFee > 0) extras.push(`delivery fee ${order.deliveryFeePercent}% ${euros(order.deliveryFee)}`);
          if (order.discount > 0) extras.push(`discount -${euros(order.discount)}`);
          return (
            <li key={order.id}>
              <p>
                <strong>{order.restaurant}</strong> · {date} · {order.type === "pickup" ? "Pick up" : "Delivery"} · {order.payment === "cash" ? "Cash" : "Card"} · {order.status}
              </p>
              <p>{order.items.map((i) => `${i.quantity} × ${i.dish}`).join(", ")}</p>
              <p>
                <strong>Total: {euros(order.total)}</strong>
                {extras.length > 0 && ` (${extras.join(", ")})`}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Login() {
  const { user, isAdmin, login, signup, logout, notice, checking } = useAuth();

  if (checking) {
    return (
      <main>
        <section>
          <h1>Login</h1>
          <p className="list-state">Checking your session...</p>
        </section>
      </main>
    );
  }

  if (user) {
    return (
      <main>
        <section>
          <h1>My account</h1>
          <div className="login-box">
            <p>
              Welcome, <strong>{user.name}</strong>! 🎉 {isAdmin && <span className="role-tag">admin</span>}
            </p>
            <p>
              You are logged in as {user.email}. You can now <Link to="/order">order online</Link>
              {isAdmin ? (
                <>
                  {" "}or <Link to="/restaurants">manage the restaurants</Link>
                </>
              ) : (
                <>
                  {" "}or <Link to="/reviews">write a review</Link>
                </>
              )}
              .
            </p>
            {user.discountCode && (
              <p className="order-eta">
                🎁 Welcome gift! Use the code <strong>{user.discountCode}</strong> to get <strong>{user.discountPercent}%</strong> off your next order.
              </p>
            )}
            <button type="button" onClick={() => logout()}>
              Log out
            </button>
          </div>
          <OrderHistory />
        </section>
      </main>
    );
  }

  return (
    <main>
      <section>
        <h1>Login</h1>
        {notice && <p className="login-error">{notice}</p>}
        <div className="auth-forms">
          <AuthForm title="Log in" fields={LOGIN_FIELDS} idPrefix="login" submitLabel="Sign in" onSubmit={(v) => login(v.email, v.password)} />
          <AuthForm
            title="Create an account"
            fields={SIGNUP_FIELDS}
            idPrefix="signup"
            submitLabel="Create account"
            onSubmit={(v) => signup(v.name, v.email, v.password)}
            note="New accounts get a 10% discount code for their next order 🎁"
          />
        </div>
      </section>

      <section>
        <h2 className="section-title">Why create a Globo account?</h2>
        <ul>
          <li>
            A <strong>discount code</strong> for your next order when you create your account.
          </li>
          <li>
            Order online and see all <Link to="/order">your orders</Link> in one place.
          </li>
          <li>
            Write <Link to="/reviews">reviews</Link> of the <Link to="/search">best restaurants near you</Link>.
          </li>
        </ul>
      </section>
    </main>
  );
}

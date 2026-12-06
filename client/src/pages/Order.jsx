// =====================================================================================
// Order online (public/order.html + js/order.js), in two steps:
//   1. type, restaurant and area (both lists come from GET /api/restaurants), your location
//      -> POST /api/checkout/validate
//   2. dishes of that brand (GET /api/menu) with quantities; the price is computed by the
//      server on every change (POST /api/checkout/total); confirm with your password and the
//      payment method -> POST /api/checkout -> confirmation + tracker.
// You need to be logged in; name and email come from the account (AuthContext).
// =====================================================================================
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import OrderTracker from "../components/OrderTracker.jsx";
import { FieldError } from "../components/FormFields.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { estimateEta, coordsOf } from "../eta.js";
import { useFetch } from "../hooks/useFetch.js";
import { labelOf, useOptions } from "../hooks/useOptions.js";

const euros = (n) => `${Number(n).toFixed(2)} €`;
const EMPTY_PRICE = { subtotal: 0, discount: 0, deliveryFee: 0, deliveryFeePercent: 0, total: 0 };

// ---------------- Step 1 ----------------
function StartForm({ onReady }) {
  const { user } = useAuth();
  const { options } = useOptions();
  const restaurants = useFetch("/api/restaurants");
  const [values, setValues] = useState({ type: "", brand: "", area: "", currentLocation: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [locationMode, setLocationMode] = useState("ask"); // ask | locating | shared | write
  const [coords, setCoords] = useState(null);
  const [locationStatus, setLocationStatus] = useState("");
  const [busy, setBusy] = useState(false);

  // useMemo: only recompute the lists when the restaurants or the chosen brand change.
  const brands = useMemo(() => {
    const withLocals = new Set((restaurants.data ?? []).map((r) => r.brand));
    return (options?.brands ?? []).filter((b) => withLocals.has(b.value));
  }, [restaurants.data, options]);
  const areas = useMemo(() => {
    const locals = (restaurants.data ?? []).filter((r) => r.brand === values.brand);
    return [...new Set(locals.map((r) => r.area))].sort();
  }, [restaurants.data, values.brand]);

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value, ...(name === "brand" ? { area: "" } : {}) }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  function shareLocation() {
    if (!navigator.geolocation) {
      setLocationMode("write");
      return setLocationStatus("Your browser can't share your location. Please write it:");
    }
    setLocationMode("locating");
    setLocationStatus("Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
        setLocationMode("shared");
        setLocationStatus("✅ Location shared");
      },
      () => {
        setLocationMode("write");
        setLocationStatus("Location not shared. Please write where you are:");
      },
      { timeout: 10000 }
    );
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    const local = {};
    if (!values.type) local.type = "Choose the type of order";
    if (!values.brand) local.restaurant = "Choose a restaurant";
    if (!values.area) local.location = "Choose the area of the restaurant";
    if (!coords && !values.currentLocation.trim()) local.currentLocation = "Please share your location or write it";
    setErrors(local);
    if (Object.keys(local).length) return;

    setBusy(true);
    try {
      const restaurant = labelOf(options, "brands", values.brand);
      const { order } = await api("/api/checkout/validate", {
        method: "POST",
        body: { restaurant, location: values.area, type: values.type },
      });
      const menu = await api("/api/menu", { query: { restaurant: values.brand } });
      const eta = estimateEta(values.area, values.type, coords || coordsOf(values.currentLocation));
      onReady({ ...order, brand: values.brand, brandLabel: restaurant, menu, eta });
    } catch (err) {
      if (err.status === 401) return; // AuthContext logs out and the page asks to log in
      setErrors(err.fieldErrors ?? {});
      setMessage(err.errors?.length ? "" : err.message);
      setBusy(false);
    }
  }

  return (
    <form className="complaint-box" noValidate onSubmit={submit}>
      <label htmlFor="user-name">Name</label>
      <input type="text" id="user-name" value={user.name} readOnly />
      <label htmlFor="user-email">Email</label>
      <input type="email" id="user-email" value={user.email} readOnly />

      <label htmlFor="order-type">Type of order</label>
      <select id="order-type" value={values.type} onChange={(e) => set("type", e.target.value)} aria-invalid={Boolean(errors.type) || undefined}>
        <option value="">Select a type</option>
        {(options?.orderTypes ?? []).map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FieldError message={errors.type} />

      <label htmlFor="restaurant-name">Name of the restaurant</label>
      <select id="restaurant-name" value={values.brand} onChange={(e) => set("brand", e.target.value)} aria-invalid={Boolean(errors.restaurant) || undefined}>
        <option value="">{restaurants.loading ? "Loading..." : "Select a restaurant"}</option>
        {brands.map((b) => (
          <option key={b.value} value={b.value}>
            {b.label}
          </option>
        ))}
      </select>
      <FieldError message={errors.restaurant || restaurants.error?.message} />

      <label htmlFor="restaurant-location">Location of the restaurant</label>
      <select id="restaurant-location" value={values.area} onChange={(e) => set("area", e.target.value)} disabled={!values.brand} aria-invalid={Boolean(errors.location) || undefined}>
        <option value="">{values.brand ? "Select an area" : "Choose a restaurant first"}</option>
        {areas.map((a) => (
          <option key={a}>{a}</option>
        ))}
      </select>
      <FieldError message={errors.location} />

      <label htmlFor="current-location">Current location</label>
      {locationMode === "ask" && (
        <div className="location-choice">
          <p>Do you want to share your location?</p>
          <button type="button" onClick={shareLocation}>
            📍 Yes, use my location
          </button>
          <button
            type="button"
            onClick={() => {
              setLocationMode("write");
              setLocationStatus("Write where you are:");
            }}
          >
            No, I&apos;ll write it
          </button>
        </div>
      )}
      {locationStatus && <p className="location-status">{locationStatus}</p>}
      {locationMode === "write" && (
        <input
          type="text"
          id="current-location"
          placeholder="e.g. Salamanca, Chamberí, Retiro..."
          value={values.currentLocation}
          onChange={(e) => set("currentLocation", e.target.value)}
          aria-invalid={Boolean(errors.currentLocation) || undefined}
          autoFocus
        />
      )}
      <FieldError message={errors.currentLocation} />

      <p className="login-error" role="alert" hidden={!message}>
        {message}
      </p>
      <button type="submit" disabled={busy}>
        {busy ? "Checking..." : "Next Page"}
      </button>
    </form>
  );
}

// ---------------- Step 2 ----------------
function Checkout({ order, onRestart }) {
  const { user, refreshUser } = useAuth();
  const [quantities, setQuantities] = useState({});
  const [discountCode, setDiscountCode] = useState(user.discountCode ?? "");
  const [serverPrice, setPrice] = useState(EMPTY_PRICE);
  const [priceError, setPriceError] = useState("");
  const [stage, setStage] = useState("choose"); // choose | pay | done
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [placed, setPlaced] = useState(null);

  const items = useMemo(
    () => Object.entries(quantities).filter(([, q]) => Number(q) > 0).map(([dish, q]) => ({ dish, quantity: Number(q) })),
    [quantities]
  );

  // Ask the server for the price every time the dishes or the code change.
  useEffect(() => {
    if (stage === "done") return undefined;
    if (items.length === 0) return undefined; // nothing to price: shown as EMPTY_PRICE below
    let current = true; // ignore the answer if a newer request has started
    api("/api/checkout/total", {
      method: "POST",
      body: { restaurant: order.brandLabel, items, type: order.type, travelMinutes: order.eta.travelMinutes, discountCode: discountCode.trim() },
    })
      .then((p) => current && (setPrice(p), setPriceError("")))
      .catch((err) => current && setPriceError(err.message));
    return () => {
      current = false;
    };
  }, [items, discountCode, order, stage]);

  function goToPayment() {
    if (items.length === 0) {
      setErrors({ dishes: "Please choose at least one dish." });
      return;
    }
    setErrors({});
    setStage("pay");
  }

  async function confirm(payment) {
    setMessage("");
    if (!password) return setErrors({ password: "Please write your password to confirm the order." });
    try {
      const result = await api("/api/checkout", {
        method: "POST",
        body: {
          password,
          restaurant: order.brandLabel,
          location: order.area,
          type: order.type,
          travelMinutes: order.eta.travelMinutes,
          items,
          discountCode: discountCode.trim(),
          payment,
        },
      });
      setPlaced(result.order);
      setStage("done");
      setPassword("");
      refreshUser(); // the welcome code may have been used
    } catch (err) {
      if (err.status === 401) return;
      setErrors(err.fieldErrors ?? {});
      setMessage(err.errors?.length ? "" : err.message);
    }
  }

  const price = items.length ? serverPrice : EMPTY_PRICE;
  const who = order.type === "pickup" ? "at the restaurant" : "to the delivery driver";
  const locked = stage === "done";

  return (
    <div className="complaint-box">
      <p className="order-eta">{order.eta.text}</p>
      <p>
        <strong>Food Order</strong> — {order.restaurant} · choose how many of each dish
      </p>
      <div>
        {order.menu.length === 0 && <p>This restaurant has no dishes yet.</p>}
        {order.menu.map((dish, i) => (
          <div key={dish.id}>
            <label htmlFor={`qty-${i}`}>
              {dish.name} — {euros(dish.price)}
            </label>
            <input
              type="number"
              id={`qty-${i}`}
              min="0"
              max="50"
              value={quantities[dish.name] ?? 0}
              disabled={locked}
              onChange={(e) => setQuantities((q) => ({ ...q, [dish.name]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <label htmlFor="discount-code">Discount code (optional)</label>
      <input type="text" id="discount-code" placeholder="GLOBO-XXXXXX" autoComplete="off" value={discountCode} disabled={locked} onChange={(e) => setDiscountCode(e.target.value)} aria-invalid={Boolean(errors.discountCode) || undefined} />
      <FieldError message={errors.discountCode} />
      {discountCode.trim() && items.length > 0 && (
        <p className="location-status">{price.discountError ? `❌ ${price.discountError}` : price.discount > 0 ? "✅ Code applied" : ""}</p>
      )}

      <p>
        Subtotal: <output>{euros(price.subtotal)}</output>
      </p>
      {order.type === "delivery" && (
        <p>
          Delivery fee ({price.deliveryFeePercent || (order.eta.travelMinutes <= 15 ? 5 : 7)}%, ~{order.eta.travelMinutes} min ride): <output>{euros(price.deliveryFee)}</output>
        </p>
      )}
      {price.discount > 0 && (
        <p>
          Discount: <output>-{euros(price.discount)}</output>
        </p>
      )}
      <p>
        <strong>
          Total: <output>{euros(price.total)}</output>
        </strong>
      </p>
      {priceError && items.length > 0 && <p className="login-error">{priceError}</p>}
      <FieldError message={errors.dishes} />

      {stage === "choose" && (
        <button type="button" onClick={goToPayment}>
          Order
        </button>
      )}

      {stage === "pay" && (
        <div className="location-choice">
          <label htmlFor="order-password">Confirm with your password</label>
          <input type="password" id="order-password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(errors.password) || undefined} autoFocus />
          <FieldError message={errors.password} />
          <p>How will you pay {who}?</p>
          <button type="button" onClick={() => confirm("cash")}>
            💶 Cash
          </button>
          <button type="button" onClick={() => confirm("card")}>
            💳 Card
          </button>
          <p className="login-error" role="alert" hidden={!message}>
            {message}
          </p>
        </div>
      )}

      {stage === "done" && placed && (
        <>
          <p className="order-eta" style={{ whiteSpace: "pre-line" }}>
            {[
              "✅ Order placed!",
              `Subtotal: ${euros(placed.subtotal)}`,
              placed.deliveryFee > 0 ? `Delivery fee (${placed.deliveryFeePercent}%): ${euros(placed.deliveryFee)}` : null,
              placed.discount > 0 ? `Discount: -${euros(placed.discount)}` : null,
              `Total: ${euros(placed.total)}`,
              `You will pay ${who}${placed.payment === "cash" ? " in cash." : " by card."}`,
            ]
              .filter(Boolean)
              .join("\n")}
          </p>
          <p>
            You can see it in <Link to="/login">your order history</Link>.
          </p>
          <OrderTracker minutes={order.eta.etaMinutes} type={order.type} />
          <button type="button" onClick={onRestart}>
            Make another order
          </button>
        </>
      )}
    </div>
  );
}

export default function Order() {
  const { user, checking } = useAuth();
  const [order, setOrder] = useState(null); // null = step 1; an object = step 2

  let body;
  if (checking) body = <p className="list-state">Checking your session...</p>;
  else if (!user) {
    body = (
      <div className="complaint-box">
        <p>
          🔒 <strong>You need an account to order.</strong>
        </p>
        <p>Log in or create your account in a few seconds (and get a discount code for your next order 🎁).</p>
        <p>
          <Link to="/login">Go to login</Link>
        </p>
      </div>
    );
  } else if (!order) body = <StartForm onReady={setOrder} />;
  else body = <Checkout order={order} onRestart={() => setOrder(null)} />;

  return (
    <main>
      <section>
        <h1>Order Online</h1>
        {body}
      </section>
    </main>
  );
}

// =====================================================================================
// OrderPage: pedir online (antes order.html + js/order.js). Necesita sesion (Protected).
// =====================================================================================
// Tres pasos, con useReducer: el pedido pasa de un paso a otro con una "accion", y el
// reducer decide el estado nuevo. Asi los datos que van juntos (paso, restaurante, zona,
// tipo, tiempo estimado, pedido guardado) cambian todos a la vez y en un solo sitio.
//   "form"   -> tipo de pedido, restaurante, zona y donde estas   (POST /api/checkout/order)
//   "menu"   -> cantidades, codigo de descuento y precio          (POST /api/checkout/order/total)
//   "placed" -> confirmado con la contrasena y la forma de pago   (POST /api/checkout/orders)
// Todas las listas salen de la API: marcas y tipos (/api/options), zonas de cada marca
// (/api/restaurants?brand=) y la carta (/api/dishes?brand=).
// =====================================================================================
import { useEffect, useReducer, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api.js";
import useFetch from "../hooks/useFetch.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useOptions } from "../context/OptionsContext.jsx";
import FormField from "../components/FormField.jsx";
import { euros } from "../labels.js";

// ---------- Tiempo estimado (igual que en la Practica 1) ----------
const AREA_COORDS = {
  centro: [40.4168, -3.7038], chamartin: [40.4589, -3.6773], tetuan: [40.46, -3.699], moncloa: [40.435, -3.719],
  chamberi: [40.434, -3.703], retiro: [40.411, -3.676], fuencarral: [40.498, -3.709], montecarmelo: [40.505, -3.697],
  salamanca: [40.43, -3.677], arganzuela: [40.398, -3.699], latina: [40.403, -3.736], carabanchel: [40.383, -3.728],
  usera: [40.387, -3.706], vallecas: [40.39, -3.665], moratalaz: [40.407, -3.644], ciudadlineal: [40.444, -3.651],
  hortaleza: [40.472, -3.641], villaverde: [40.346, -3.709], vicalvaro: [40.404, -3.608], sanblas: [40.429, -3.615],
  barajas: [40.47, -3.58], atocha: [40.407, -3.691], sol: [40.4169, -3.7035],
};
const normalize = (text) => String(text ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
function coordsOf(text) {
  const key = normalize(text);
  if (AREA_COORDS[key]) return AREA_COORDS[key];
  const area = Object.keys(AREA_COORDS).find((a) => key.includes(a));
  return area ? AREA_COORDS[area] : null;
}
function distanceKm(a, b) {
  const R = 6371, toRad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * toRad, dLon = (b[1] - a[1]) * toRad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toRad) * Math.cos(b[0] * toRad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
// { text, etaMinutes, travelMinutes } segun la distancia (el 1.3: las calles no son rectas)
function estimate(restaurantArea, type, from) {
  const to = coordsOf(restaurantArea);
  if (!from || !to) {
    return type === "pickup"
      ? { text: "We couldn't find your location. Your order will be ready in about 15 min.", etaMinutes: 15, travelMinutes: 0 }
      : { text: "We couldn't find your location. Estimated delivery time: about 30–45 min.", etaMinutes: 40, travelMinutes: 25 };
  }
  const km = distanceKm(from, to) * 1.3;
  if (type === "pickup") {
    const walk = Math.max(5, Math.round(((km / 5) * 60) / 5) * 5);
    return { text: `🚶 The restaurant is about ${km.toFixed(1)} km away (~${walk} min walking). Your order will be ready in about 15 min.`, etaMinutes: 15, travelMinutes: 0 };
  }
  const low = Math.round((15 + (km / 20) * 60) / 5) * 5;
  return {
    text: `🛵 Estimated delivery time: ${low}–${low + 10} min (${km.toFixed(1)} km away)`,
    etaMinutes: low,
    travelMinutes: Math.max(5, Math.round(((km / 20) * 60) / 5) * 5),
  };
}

// ---------- Los pasos del pedido (useReducer) ----------
const START = { step: "form", order: null, placed: null };
function orderReducer(state, action) {
  switch (action.type) {
    case "checked": // el servidor confirmo restaurante + zona: a elegir platos
      return { step: "menu", order: action.order, placed: null };
    case "placed": // pedido guardado: confirmacion y seguimiento
      return { ...state, step: "placed", placed: action.placed };
    case "restart":
      return START;
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

// ---------- Paso 1: restaurante, zona, tipo y ubicacion ----------
function OrderForm({ onChecked }) {
  const { user } = useAuth();
  const options = useOptions();
  const [type, setType] = useState("");
  const [brand, setBrand] = useState("");
  const [location, setLocation] = useState("");
  const [shareChoice, setShareChoice] = useState(null); // null | "shared" | "write"
  const [coords, setCoords] = useState(null);
  const [currentLocation, setCurrentLocation] = useState("");
  const [locationStatus, setLocationStatus] = useState(null);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // Las zonas donde esa marca tiene local
  const locals = useFetch(brand ? `/restaurants?brand=${brand}` : null);
  const areas = [...new Set((locals.data ?? []).map((r) => r.area))].map((a) => ({ value: a, label: a }));
  const brandName = options?.brands.find((b) => b.value === brand)?.label ?? "";

  function useMyLocation() {
    if (!navigator.geolocation) {
      setShareChoice("write");
      setLocationStatus("Your browser can't share your location. Please write it:");
      return;
    }
    setLocationStatus("Getting your location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
        setShareChoice("shared");
        setLocationStatus("✅ Location shared");
      },
      () => {
        setShareChoice("write");
        setLocationStatus("Location not shared. Please write where you are:");
      },
      { timeout: 10000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!coords && !currentLocation.trim()) {
      setError("Please share your location or write it.");
      return;
    }
    setSending(true);
    try {
      // El servidor comprueba que la marca tiene local en esa zona (400 si no)
      await apiRequest("POST", "/checkout/order", { restaurant: brandName, location, type });
      const eta = estimate(location, type, coords ?? coordsOf(currentLocation));
      onChecked({ brand, restaurant: brandName, location, type, ...eta });
    } catch (err) {
      setError(Object.values(err.fieldErrors ?? {}).join(". ") || err.message);
      setSending(false);
    }
  }

  return (
    <form className="complaint-box" onSubmit={handleSubmit} noValidate>
      {/* Nombre y email salen de la cuenta con la que se ha entrado */}
      <FormField id="user-name" label="Name" value={user.name} readOnly />
      <FormField id="user-email" label="Email" type="email" value={user.email} readOnly />
      <FormField id="order-type" label="Type of order" type="select" options={options?.orderTypes ?? []}
        placeholder="Select a type" value={type} onChange={(e) => setType(e.target.value)} />
      <FormField id="restaurant-name" label="Name of the restaurant" type="select" options={options?.brands ?? []}
        placeholder="Select a restaurant" value={brand} onChange={(e) => { setBrand(e.target.value); setLocation(""); }} />
      <FormField id="restaurant-location" label="Location of the restaurant" type="select" options={areas}
        placeholder={brand ? "Select an area" : "Choose a restaurant first"} value={location}
        onChange={(e) => setLocation(e.target.value)} disabled={!brand} />

      <label htmlFor="current-location">Current location</label>
      {shareChoice === null && (
        <div className="location-choice">
          <p>Do you want to share your location?</p>
          <button type="button" onClick={useMyLocation}>📍 Yes, use my location</button>{" "}
          <button type="button" onClick={() => { setShareChoice("write"); setLocationStatus("Write where you are:"); }}>
            No, I&apos;ll write it
          </button>
        </div>
      )}
      {locationStatus && <p className="location-status">{locationStatus}</p>}
      {shareChoice === "write" && (
        <input id="current-location" type="text" placeholder="e.g. Salamanca, Chamberí, Retiro..."
          value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value)} autoFocus />
      )}

      {error && <p className="login-error" role="alert">{error}</p>}
      <button type="submit" disabled={sending || !type || !brand || !location}>
        {sending ? "Checking..." : "Next Page"}
      </button>
    </form>
  );
}

// ---------- Paso 3: barra de seguimiento del pedido ----------
const SECONDS_PER_MINUTE = 60;
function Tracker({ minutes, type }) {
  const [percent, setPercent] = useState(0);
  const start = useRef(Date.now());
  const duration = minutes * SECONDS_PER_MINUTE * 1000;
  const done = percent >= 100;
  const message = type === "pickup" ? "Your order is ready! You can pick it up at the restaurant." : "Your order has arrived! Enjoy your meal 😋";

  // Un intervalo que avanza la barra cada segundo; la limpieza lo para al salir
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
    const timer = setInterval(() => {
      const p = Math.min(100, ((Date.now() - start.current) / duration) * 100);
      setPercent(p);
      if (p >= 100) {
        clearInterval(timer);
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("GLOBO", { body: message, icon: "/images/image.png" });
        }
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [duration, message]);

  let phase = "👨‍🍳 Preparing your order...";
  if (done) phase = "✅ Done!";
  else if (percent >= 40) phase = type === "pickup" ? "🥡 Almost ready for pick up..." : percent < 90 ? "🛵 Your order is on the way..." : "📍 The driver is almost there...";
  const left = Math.ceil((duration * (1 - percent / 100)) / (SECONDS_PER_MINUTE * 1000));

  return (
    <div className="order-tracker">
      <p className="tracker-status">{phase}</p>
      <div className="tracker-bar" role="progressbar" aria-label="Order progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(percent)}>
        <div className="tracker-fill" style={{ width: `${percent}%` }}></div>
      </div>
      {!done && <p className="tracker-time">⏱️ About {left} min left</p>}
      {done && <p className="tracker-arrived" role="alert">🎉 {message}</p>}
    </div>
  );
}

// ---------- Paso 2 y 3: platos, precio, pago y confirmacion ----------
function Checkout({ order, placed, onPlaced, onRestart }) {
  const { welcome } = useAuth();
  const menu = useFetch(`/dishes?brand=${order.brand}`);
  const [quantities, setQuantities] = useState({});
  const [discountCode, setDiscountCode] = useState(welcome?.discountCode ?? "");
  const [price, setPrice] = useState(null);
  const [dishError, setDishError] = useState(null);
  const [paying, setPaying] = useState(false);
  const [password, setPassword] = useState("");
  const [paymentError, setPaymentError] = useState(null);
  const [payment, setPayment] = useState(null);

  const items = Object.entries(quantities)
    .filter(([, qty]) => Number(qty) > 0)
    .map(([dish, qty]) => ({ dish, quantity: Number(qty) }));
  const itemsKey = JSON.stringify(items);

  // El precio lo calcula el servidor cada vez que cambian los platos o el codigo
  useEffect(() => {
    if (placed) return;
    const list = JSON.parse(itemsKey);
    if (list.length === 0) {
      setPrice(null);
      return;
    }
    let ignore = false;
    const timer = setTimeout(() => {
      apiRequest("POST", "/checkout/order/total", {
        restaurant: order.restaurant, type: order.type, travelMinutes: order.travelMinutes, items: list, discountCode: discountCode.trim(),
      })
        .then((p) => !ignore && setPrice(p))
        .catch((err) => !ignore && setDishError(err.message));
    }, 250);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [itemsKey, discountCode, order, placed]);

  function startPayment() {
    if (items.length === 0) {
      setDishError("Please choose at least one dish.");
      return;
    }
    setDishError(null);
    setPaying(true);
  }

  async function confirm(method) {
    setPaymentError(null);
    if (!password) {
      setPaymentError("Please write your password to confirm the order.");
      return;
    }
    try {
      const result = await apiRequest("POST", "/checkout/orders", {
        password, restaurant: order.restaurant, location: order.location, type: order.type,
        travelMinutes: order.travelMinutes, items, discountCode: discountCode.trim(), payment: method,
      });
      setPayment(method);
      setPaying(false);
      setPassword("");
      onPlaced(result.order);
    } catch (err) {
      setPaymentError(err.message); // p. ej. "Incorrect password"
    }
  }

  const shown = placed ?? price;
  const codeStatus = !discountCode.trim() || !price
    ? null
    : price.discountError ? `❌ ${price.discountError}` : price.discount > 0 ? "✅ Code applied" : null;

  return (
    <div className="complaint-box">
      <p className="order-eta">{order.text}</p>
      <p>
        <strong>Food Order</strong> — {order.restaurant} ({order.location}). Choose how many of each dish:
      </p>
      {menu.loading && <p>Loading the menu...</p>}
      {menu.error && <p className="login-error">Could not load the menu. Please try again later.</p>}
      {(menu.data ?? []).map((dish) => (
        <FormField key={dish.id} id={`qty-${dish.id}`} label={`${dish.name} — ${euros(dish.price)}`} type="number" min="0"
          value={quantities[dish.name] ?? "0"} disabled={Boolean(placed)}
          onChange={(e) => setQuantities({ ...quantities, [dish.name]: e.target.value })} />
      ))}

      <FormField id="discount-code" label="Discount code (optional)" placeholder="GLOBO-XXXXXX" autoComplete="off"
        value={discountCode} disabled={Boolean(placed)} onChange={(e) => setDiscountCode(e.target.value)} />
      {codeStatus && <p className="location-status">{codeStatus}</p>}

      {/* Desglose del precio: lo calcula el servidor */}
      <p>Subtotal: <output>{euros(shown?.subtotal ?? 0)}</output></p>
      {order.type === "delivery" && shown && (
        <p>Delivery fee ({shown.deliveryFeePercent}%, ~{order.travelMinutes} min ride): <output>{euros(shown.deliveryFee)}</output></p>
      )}
      {shown?.discount > 0 && <p>Discount: <output>-{euros(shown.discount)}</output></p>}
      <p><strong>Total: <output>{euros(shown?.total ?? 0)}</output></strong></p>
      {dishError && <p className="login-error" role="alert">{dishError}</p>}

      {!placed && !paying && <button type="button" onClick={startPayment}>Order</button>}

      {!placed && paying && (
        <div className="location-choice">
          <FormField id="order-password" label="Confirm with your password" type="password" autoComplete="current-password"
            value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          <p>{order.type === "pickup" ? "How will you pay at the restaurant?" : "How will you pay the delivery driver?"}</p>
          <button type="button" onClick={() => confirm("cash")}>💶 Cash</button>{" "}
          <button type="button" onClick={() => confirm("card")}>💳 Card</button>
          {paymentError && <p className="login-error" role="alert">{paymentError}</p>}
        </div>
      )}

      {placed && (
        <>
          <p className="order-eta" style={{ whiteSpace: "pre-line" }}>
            {[
              "✅ Order placed!",
              `Subtotal: ${euros(placed.subtotal)}`,
              ...(placed.deliveryFee > 0 ? [`Delivery fee (${placed.deliveryFeePercent}%): ${euros(placed.deliveryFee)}`] : []),
              ...(placed.discount > 0 ? [`Discount: -${euros(placed.discount)}`] : []),
              `Total: ${euros(placed.total)}`,
              `You will pay ${order.type === "pickup" ? "at the restaurant" : "to the delivery driver"}${payment === "cash" ? " in cash." : " by card."}`,
            ].join("\n")}
          </p>
          <p>
            You can see it in <Link to="/account">your order history</Link>.
          </p>
          <Tracker minutes={order.etaMinutes} type={order.type} />
          <button type="button" onClick={onRestart}>Make another order</button>
        </>
      )}
    </div>
  );
}

export default function OrderPage() {
  const [state, dispatch] = useReducer(orderReducer, START);
  return (
    <section>
      <h1>Order Online</h1>
      {state.step === "form" ? (
        <OrderForm onChecked={(order) => dispatch({ type: "checked", order })} />
      ) : (
        <Checkout
          order={state.order}
          placed={state.placed}
          onPlaced={(placed) => dispatch({ type: "placed", placed })}
          onRestart={() => dispatch({ type: "restart" })}
        />
      )}
    </section>
  );
}

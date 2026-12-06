// AccountPage: pagina protegida (solo con sesion). Quien ha entrado, su rol, el codigo de
// bienvenida si aun no lo ha usado y su historial de pedidos (GET /api/checkout/orders).
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import useFetch from "../hooks/useFetch.js";
import { euros } from "../labels.js";

const when = (iso) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function OrderHistory() {
  const { data, loading, error } = useFetch("/checkout/orders");
  if (loading) return <p>Loading...</p>;
  if (error) return <p className="login-error">Could not load your orders ({error.message}).</p>;
  if (data.length === 0)
    return (
      <p>
        You haven&apos;t placed any orders yet. <Link to="/order">Make your first order</Link>.
      </p>
    );
  return (
    <ul className="history-list">
      {data.map((order) => {
        const extras = [];
        if (order.deliveryFee > 0) extras.push(`delivery fee ${order.deliveryFeePercent}% ${euros(order.deliveryFee)}`);
        if (order.discount > 0) extras.push(`discount -${euros(order.discount)}`);
        return (
          <li key={order.id}>
            <p>
              <strong>
                {order.restaurant} ({order.location})
              </strong>{" "}
              · {when(order.date)} · {order.type === "pickup" ? "Pick up" : "Delivery"} ·{" "}
              {order.payment === "cash" ? "Cash" : "Card"}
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
  );
}

export default function AccountPage() {
  const { user, welcome } = useAuth();
  return (
    <section>
      <h1>My account</h1>
      <div className="login-box">
        <p>
          Welcome, <strong>{user.name}</strong>! 🎉
        </p>
        <p>Email: {user.email}</p>
        <p>Role: {user.role === "admin" ? "Administrator (you can manage restaurants, dishes, riders…)" : "Customer"}</p>
        {welcome?.discountCode && (
          <p className="order-eta">
            🎁 Welcome gift! Use the code <strong>{welcome.discountCode}</strong> to get{" "}
            <strong>{welcome.discountPercent}</strong>% off your next order.
          </p>
        )}
        <p>
          You can now <Link to="/order">order online</Link>.
        </p>
      </div>
      <div className="login-box">
        <h2>📜 My orders</h2>
        <OrderHistory />
      </div>
    </section>
  );
}

// AccountPage: pagina protegida (solo con sesion). Muestra quien ha entrado, su rol y
// el codigo de bienvenida si acaba de registrarse.
import { useAuth } from "../context/AuthContext.jsx";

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
      </div>
    </section>
  );
}

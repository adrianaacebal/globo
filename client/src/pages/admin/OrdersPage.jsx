// Manage orders (admin only). The restaurant and rider <select> are filled from the API.
import CrudPage from "../../components/CrudPage.jsx";

const STATUS_ICONS = { pending: "🕒", preparing: "🍳", "on-the-way": "🛵", delivered: "✅", cancelled: "❌" };
const euros = (n) => `${Number(n).toFixed(2)} €`;

const config = {
  endpoint: "/api/orders",
  label: "order",
  title: "Manage orders",
  intro: "Every order, including the ones customers place from the web.",
  readRole: "admin",
  filters: [
    { name: "search", label: "Customer", type: "search", placeholder: "e.g. Alice" },
    { name: "type", label: "Type", type: "select", options: "orderTypes", all: "All types" },
    { name: "status", label: "Status", type: "select", options: "orderStatuses", all: "All statuses" },
    {
      name: "paid",
      label: "Paid",
      type: "select",
      all: "All",
      options: [
        { value: "true", label: "💳 Paid" },
        { value: "false", label: "💶 Not paid yet" },
      ],
    },
  ],
  fields: [
    { name: "customer", label: "Customer", required: true, minLength: 2, maxLength: 60, placeholder: "e.g. Alice" },
    {
      name: "restaurantId",
      label: "Restaurant",
      type: "select",
      required: true,
      options: { endpoint: "/api/restaurants", toOption: (r) => ({ value: String(r.id), label: `${r.name} (#${r.id})` }) },
    },
    {
      name: "riderId",
      label: "Rider",
      type: "select",
      emptyLabel: "No rider (pickup)",
      options: { endpoint: "/api/riders", toOption: (r) => ({ value: String(r.id), label: `${r.name} · ${r.area} (#${r.id})` }) },
    },
    { name: "type", label: "Type", type: "select", options: "orderTypes", required: true },
    { name: "status", label: "Status", type: "select", options: "orderStatuses", required: true },
    { name: "total", label: "Total (€)", type: "number", step: "0.01", required: true, min: 0, max: 1000, placeholder: "18.60" },
    { name: "paid", label: "Paid", type: "checkbox", default: true },
  ],
  describe: (o) => ({
    icon: STATUS_ICONS[o.status] || "🧾",
    title: `${o.customer} · ${euros(o.total)}`,
    subtitle: `${o.status} · ${o.type} · restaurant #${o.restaurantId}${o.riderId ? ` · rider #${o.riderId}` : ""} · ${o.paid ? "paid" : "not paid"}${o.userId ? " · 🌐 web" : ""} · #${o.id}`,
  }),
  renderStats: (s) => [
    `Total: ${s.total}`,
    `💳 Paid: ${s.paid}`,
    `Revenue: ${euros(s.revenue)}`,
    `Average: ${euros(s.averageTotal)}`,
    ...Object.entries(s.byStatus).map(([st, n]) => `${STATUS_ICONS[st] || ""} ${st}: ${n}`),
  ],
};

export default function OrdersPage() {
  return <CrudPage config={config} />;
}

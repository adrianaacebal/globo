// =====================================================================================
// resources.js  ->  lo que cambia de una pagina de gestion a otra (ver ResourcePage.jsx)
// =====================================================================================
//   endpoint     -> la ruta de la API (sin /api)
//   filters      -> los filtros de la lista (se mandan como ?nombre=valor)
//   fields       -> los campos del formulario (los mismos nombres que espera el validator)
//   options      -> de donde salen las opciones de un <select>: una lista de /api/options
//                   ("brands", "areas"...), "restaurants" / "riders" (de la API) o una lista fija
//   describe     -> icono, titulo y subtitulo de cada fila
//   stats        -> los textos de GET /stats
//   canCreate / canChange / cannotCreate -> que se ensena a cada usuario (la API decide: 401/403)
// =====================================================================================
import { TYPE_ICONS, CATEGORY_ICONS, VEHICLE_ICONS, STATUS_ICONS, euros, labelOf } from "./labels.js";

const isAdmin = (user) => user?.role === "admin";
const adminOnly = {
  canCreate: isAdmin,
  canChange: isAdmin,
  cannotCreate: (user) =>
    user ? "Only administrators can add, edit or delete here." : "Log in as an administrator to add, edit or delete.",
};

// Opciones si / no de los filtros de casillas (true / false)
const yesNo = (yes, no) => [
  { value: "true", label: yes },
  { value: "false", label: no },
];
const RATINGS = [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${"⭐".repeat(n)} ${n}` }));
const search = (label, placeholder) => ({ name: "search", label, type: "search", placeholder });

export const RESOURCES = {
  restaurants: {
    endpoint: "/restaurants",
    label: "restaurant",
    title: "Manage restaurants",
    intro: "Add, edit or delete the GLOBO restaurants. Every change is saved on the server.",
    filters: [
      search("Name", "e.g. Gran Vía"),
      { name: "brand", label: "Brand", type: "select", options: "brands", placeholder: "All brands" },
      { name: "area", label: "Area", type: "select", options: "areas", placeholder: "All areas" },
      { name: "type", label: "Type", type: "select", options: "types", placeholder: "All types" },
      { name: "delivery", label: "Delivery", type: "select", options: yesNo("🛵 Home delivery", "🏪 Pickup only"), placeholder: "All" },
    ],
    fields: [
      { name: "name", label: "Name", placeholder: "e.g. Telepizza Sol" },
      { name: "brand", label: "Brand", type: "select", options: "brands", placeholder: "Select a brand" },
      { name: "area", label: "Area", type: "select", options: "areas", placeholder: "Select an area" },
      { name: "type", label: "Type", type: "select", options: "types", placeholder: "Select a type" },
      { name: "delivery", label: "Home delivery", type: "checkbox" },
      { name: "lat", label: "Latitude", type: "number", step: "any", placeholder: "40.4168" },
      { name: "lon", label: "Longitude", type: "number", step: "any", placeholder: "-3.7038" },
    ],
    describe: (r, o) => ({
      icon: TYPE_ICONS[r.type] ?? "📍",
      title: r.name,
      subtitle: `${labelOf(o?.brands, r.brand)} · ${r.area} · ${r.delivery ? "🛵 delivery" : "🏪 pickup only"} · #${r.id}`,
    }),
    stats: (s) => [
      `Total: ${s.total}`,
      `🛵 Delivery: ${s.withDelivery}`,
      `🏪 Pickup only: ${s.total - s.withDelivery}`,
      ...Object.entries(s.byType).map(([t, n]) => `${TYPE_ICONS[t] ?? ""} ${t}: ${n}`),
      ...Object.entries(s.byArea).map(([a, n]) => `📍 ${a}: ${n}`),
    ],
    ...adminOnly,
  },

  dishes: {
    endpoint: "/dishes",
    label: "dish",
    plural: "dishes",
    title: "Manage dishes",
    intro: "The menu of every brand. Prices are in euros.",
    filters: [
      search("Name", "e.g. pizza"),
      { name: "brand", label: "Brand", type: "select", options: "brands", placeholder: "All brands" },
      { name: "category", label: "Category", type: "select", options: "categories", placeholder: "All categories" },
      { name: "minPrice", label: "Min price (€)", type: "number", min: 0 },
      { name: "maxPrice", label: "Max price (€)", type: "number", min: 0 },
    ],
    fields: [
      { name: "name", label: "Name", placeholder: "e.g. Veggie Pizza" },
      { name: "brand", label: "Brand", type: "select", options: "brands", placeholder: "Select a brand" },
      { name: "category", label: "Category", type: "select", options: "categories", placeholder: "Select a category" },
      { name: "price", label: "Price (€)", type: "number", step: "0.01", min: 0.1, max: 500 },
    ],
    describe: (d, o) => ({
      icon: CATEGORY_ICONS[d.category] ?? "🍽️",
      title: `${d.name} — ${euros(d.price)}`,
      subtitle: `${labelOf(o?.brands, d.brand)} · ${d.category} · #${d.id}`,
    }),
    stats: (s) => [
      `Total: ${s.total}`,
      ...(s.total > 0
        ? [`Average: ${euros(s.averagePrice)}`, `Cheapest: ${euros(s.minPrice)}`, `Most expensive: ${euros(s.maxPrice)}`]
        : []),
      ...Object.entries(s.byCategory).map(([c, g]) => `${CATEGORY_ICONS[c] ?? ""} ${c}: ${g.count}`),
    ],
    ...adminOnly,
  },

  riders: {
    endpoint: "/riders",
    label: "rider",
    title: "Manage riders",
    intro: "The people who deliver GLOBO orders.",
    filters: [
      search("Name", "e.g. Lucía"),
      { name: "vehicle", label: "Vehicle", type: "select", options: "vehicles", placeholder: "All vehicles" },
      { name: "area", label: "Area", type: "select", options: "areas", placeholder: "All areas" },
      { name: "available", label: "Available", type: "select", options: yesNo("✅ Available", "⛔ Not available"), placeholder: "All" },
    ],
    fields: [
      { name: "name", label: "Name" },
      { name: "vehicle", label: "Vehicle", type: "select", options: "vehicles", placeholder: "Select a vehicle" },
      { name: "area", label: "Area", type: "select", options: "areas", placeholder: "Select an area" },
      { name: "available", label: "Available now", type: "checkbox" },
      { name: "rating", label: "Rating (0 to 5)", type: "number", step: "0.1", min: 0, max: 5 },
    ],
    describe: (r) => ({
      icon: VEHICLE_ICONS[r.vehicle] ?? "🛵",
      title: r.name,
      subtitle: `${r.vehicle} · ${r.area} · ⭐ ${r.rating} · ${r.available ? "available" : "not available"} · #${r.id}`,
    }),
    stats: (s) => [
      `Total: ${s.total}`,
      `✅ Available: ${s.available}`,
      `⭐ Average: ${s.averageRating}`,
      ...Object.entries(s.byVehicle).map(([v, n]) => `${VEHICLE_ICONS[v] ?? ""} ${v}: ${n}`),
    ],
    ...adminOnly,
  },

  coupons: {
    endpoint: "/coupons",
    label: "coupon",
    title: "Manage coupons",
    intro: "Discount codes customers can use when they order.",
    filters: [
      search("Code", "e.g. GLOBO"),
      { name: "active", label: "Active", type: "select", options: yesNo("✅ Active", "⛔ Inactive"), placeholder: "All" },
      { name: "orderType", label: "Valid for", type: "select", options: "couponOrderTypes", placeholder: "Any" },
    ],
    fields: [
      { name: "code", label: "Code", placeholder: "e.g. SUMMER10" },
      { name: "percent", label: "Discount (%)", type: "number", step: "1", min: 1, max: 90 },
      { name: "active", label: "Active", type: "checkbox" },
      { name: "orderType", label: "Valid for", type: "select", options: "couponOrderTypes", placeholder: "Select an order type" },
    ],
    describe: (c) => ({
      icon: c.active ? "🏷️" : "⛔",
      title: `${c.code} — ${c.percent}% off`,
      subtitle: `${c.orderType === "all" ? "all orders" : `${c.orderType} only`} · ${c.active ? "active" : "inactive"} · #${c.id}`,
    }),
    stats: (s) => [
      `Total: ${s.total}`,
      `✅ Active: ${s.active}`,
      `Average: ${s.averagePercent}%`,
      ...Object.entries(s.byOrderType).map(([t, n]) => `${t}: ${n}`),
    ],
    ...adminOnly,
  },

  orders: {
    endpoint: "/orders",
    label: "order",
    title: "Manage orders",
    intro: "Every order: its restaurant, rider, status and payment.",
    filters: [
      search("Customer", "e.g. Alice"),
      { name: "type", label: "Type", type: "select", options: "orderTypes", placeholder: "All types" },
      { name: "status", label: "Status", type: "select", options: "orderStatuses", placeholder: "All statuses" },
      { name: "paid", label: "Paid", type: "select", options: yesNo("💳 Paid", "💶 Not paid yet"), placeholder: "All" },
    ],
    fields: [
      { name: "customer", label: "Customer" },
      { name: "restaurantId", label: "Restaurant", type: "select", options: "restaurants", placeholder: "Select a restaurant" },
      { name: "riderId", label: "Rider (none for pickup)", type: "select", options: "riders", placeholder: "No rider" },
      { name: "type", label: "Type", type: "select", options: "orderTypes", placeholder: "Select a type" },
      { name: "status", label: "Status", type: "select", options: "orderStatuses", placeholder: "Select a status" },
      { name: "total", label: "Total (€)", type: "number", step: "0.01", min: 0, max: 1000 },
      { name: "paid", label: "Paid", type: "checkbox" },
    ],
    describe: (o) => ({
      icon: STATUS_ICONS[o.status] ?? "🧾",
      title: `${o.customer} · ${euros(o.total)}`,
      subtitle: `${o.status} · ${o.type} · restaurant #${o.restaurantId}${o.riderId ? ` · rider #${o.riderId}` : ""} · ${o.paid ? "paid" : "not paid"} · #${o.id}`,
    }),
    stats: (s) => [
      `Total: ${s.total}`,
      `💳 Paid: ${s.paid}`,
      `Revenue: ${euros(s.revenue)}`,
      `Average: ${euros(s.averageTotal)}`,
      ...Object.entries(s.byStatus).map(([st, n]) => `${STATUS_ICONS[st] ?? ""} ${st}: ${n}`),
    ],
    ...adminOnly,
  },

  reviews: {
    endpoint: "/reviews",
    label: "review",
    title: "Reviews",
    intro: "What GLOBO users think of each restaurant. Log in to write your own.",
    filters: [
      search("Text", "e.g. cold"),
      { name: "restaurantId", label: "Restaurant", type: "select", options: "restaurants", placeholder: "All restaurants" },
      { name: "rating", label: "Rating", type: "select", options: RATINGS, placeholder: "Any rating" },
      { name: "verified", label: "Verified", type: "select", options: yesNo("✅ Verified", "❔ Not verified"), placeholder: "All" },
    ],
    // No hay campo "author": el autor es el usuario conectado (lo pone la API con el token)
    fields: [
      { name: "restaurantId", label: "Restaurant", type: "select", options: "restaurants", placeholder: "Select a restaurant" },
      { name: "rating", label: "Rating", type: "select", options: RATINGS, placeholder: "Select a rating" },
      { name: "comment", label: "Comment", type: "textarea", placeholder: "At least 3 characters" },
      { name: "verified", label: "I ordered there with GLOBO", type: "checkbox", default: false },
    ],
    describe: (r) => ({
      icon: r.verified ? "✅" : "💬",
      title: `${"⭐".repeat(r.rating)} ${r.author}`,
      subtitle: `“${r.comment}” · restaurant #${r.restaurantId} · #${r.id}`,
    }),
    stats: (s) => [
      `Total: ${s.total}`,
      `✅ Verified: ${s.verified}`,
      `⭐ Average: ${s.averageRating}`,
      ...Object.entries(s.byRating).map(([n, c]) => `${"⭐".repeat(Number(n))}: ${c}`),
    ],
    // Cualquiera con sesion escribe; solo el dueno (o un admin) edita o borra
    canCreate: (user) => Boolean(user),
    canChange: (user, review) => isAdmin(user) || (user && review.userId === user.id),
    cannotCreate: () => "Log in to write a review.",
  },

  complaints: {
    endpoint: "/complaints",
    label: "complaint",
    title: "Manage complaints",
    intro: "Problems reported by customers on the Report a problem page.",
    filters: [
      search("Name, email or text", "e.g. cold"),
      { name: "status", label: "Status", type: "select", options: "complaintStatuses", placeholder: "All statuses" },
      { name: "type", label: "Type", type: "select", options: "complaintTypes", placeholder: "All types" },
      { name: "brand", label: "Restaurant", type: "select", options: "brands", placeholder: "All brands" },
    ],
    fields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "brand", label: "Restaurant", type: "select", options: "brands", placeholder: "Select a restaurant" },
      { name: "type", label: "Type of complaint", type: "select", options: "complaintTypes", placeholder: "Select a type" },
      { name: "date", label: "Date of the incident", type: "date" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "status", label: "Status", type: "select", options: "complaintStatuses", placeholder: "Open (default)" },
    ],
    describe: (c, o) => ({
      icon: c.status === "resolved" ? "✅" : c.status === "open" ? "📩" : "⏳",
      title: `${c.name} · ${labelOf(o?.brands, c.brand)} · ${c.type}`,
      subtitle: `“${c.message}” · ${c.status} · ${c.date} · #${c.id}`,
    }),
    stats: (s) => [`Total: ${s.total}`, ...Object.entries(s.byStatus).map(([st, n]) => `${st}: ${n}`)],
    ...adminOnly,
  },

  messages: {
    endpoint: "/messages",
    label: "message",
    title: "Manage messages",
    intro: "Messages sent from the Contact page.",
    filters: [
      search("Name, email or text", "e.g. order"),
      { name: "subject", label: "Subject", type: "select", options: "messageSubjects", placeholder: "All subjects" },
      { name: "status", label: "Status", type: "select", options: "messageStatuses", placeholder: "All statuses" },
    ],
    fields: [
      { name: "name", label: "Name" },
      { name: "email", label: "Email", type: "email" },
      { name: "subject", label: "Subject", type: "select", options: "messageSubjects", placeholder: "Select a subject" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "status", label: "Status", type: "select", options: "messageStatuses", placeholder: "New (default)" },
    ],
    describe: (m) => ({
      icon: m.status === "answered" ? "✅" : m.status === "read" ? "👀" : "✉️",
      title: `${m.name} · ${m.subject}`,
      subtitle: `“${m.message}” · ${m.email} · ${m.status} · #${m.id}`,
    }),
    stats: (s) => [`Total: ${s.total}`, ...Object.entries(s.byStatus).map(([st, n]) => `${st}: ${n}`)],
    ...adminOnly,
  },
};

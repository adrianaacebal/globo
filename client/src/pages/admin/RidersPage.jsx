// Manage riders (admin only, also for reading).
import CrudPage from "../../components/CrudPage.jsx";

const VEHICLE_ICONS = { bike: "🚲", motorbike: "🛵", car: "🚗" };

const config = {
  endpoint: "/api/riders",
  label: "rider",
  title: "Manage riders",
  intro: "The people who deliver GLOBO orders.",
  readRole: "admin",
  filters: [
    { name: "search", label: "Name", type: "search", placeholder: "e.g. Lucía" },
    { name: "vehicle", label: "Vehicle", type: "select", options: "vehicles", all: "All vehicles" },
    { name: "area", label: "Area", type: "select", options: "areas", all: "All areas" },
    {
      name: "available",
      label: "Available",
      type: "select",
      all: "All",
      options: [
        { value: "true", label: "✅ Available" },
        { value: "false", label: "⛔ Not available" },
      ],
    },
  ],
  fields: [
    { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, placeholder: "e.g. Lucía Gómez" },
    { name: "vehicle", label: "Vehicle", type: "select", options: "vehicles", required: true },
    { name: "area", label: "Area", type: "select", options: "areas", required: true },
    { name: "available", label: "Available now", type: "checkbox", default: true },
    { name: "rating", label: "Rating (0-5)", type: "number", step: "0.1", required: true, min: 0, max: 5, placeholder: "4.5" },
  ],
  describe: (r) => ({
    icon: VEHICLE_ICONS[r.vehicle] || "🛵",
    title: r.name,
    subtitle: `${r.area} · ⭐ ${r.rating} · ${r.available ? "✅ available" : "⛔ not available"} · #${r.id}`,
  }),
  renderStats: (s) => [
    `Total: ${s.total}`,
    `✅ Available: ${s.available}`,
    `⭐ Average rating: ${s.averageRating}`,
    ...Object.entries(s.byVehicle).map(([v, n]) => `${VEHICLE_ICONS[v] || ""} ${v}: ${n}`),
  ],
};

export default function RidersPage() {
  return <CrudPage config={config} />;
}

// Manage restaurants (admin). Rebuilt from public/restaurants.html + js/restaurants.js.
import CrudPage from "../../components/CrudPage.jsx";
import { labelOf } from "../../hooks/useOptions.js";

const TYPE_ICONS = { burger: "🍔", pizza: "🍕", sushi: "🍣", vegan: "🥗" };

const config = {
  endpoint: "/api/restaurants",
  label: "restaurant",
  title: "Manage restaurants",
  intro: "Add, edit or delete the GLOBO restaurants. Every change is saved in the database.",
  readRole: null, // anyone can read restaurants; only admins can write (CrudPage default)
  filters: [
    { name: "search", label: "Name or area", type: "search", placeholder: "e.g. Gran Vía" },
    { name: "brand", label: "Brand", type: "select", options: "brands", all: "All brands" },
    { name: "area", label: "Area", type: "select", options: "areas", all: "All areas" },
    { name: "type", label: "Type", type: "select", options: "types", all: "All types" },
    {
      name: "delivery",
      label: "Delivery",
      type: "select",
      all: "All",
      options: [
        { value: "true", label: "🛵 Home delivery" },
        { value: "false", label: "🏪 Pickup only" },
      ],
    },
  ],
  fields: [
    { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, placeholder: "e.g. Telepizza Sol" },
    { name: "brand", label: "Brand", type: "select", options: "brands", required: true },
    { name: "area", label: "Area", type: "select", options: "areas", required: true },
    { name: "type", label: "Type", type: "select", options: "types", required: true },
    { name: "delivery", label: "Home delivery", type: "checkbox", default: true },
    { name: "lat", label: "Latitude", type: "number", step: "any", required: true, min: -90, max: 90, placeholder: "40.4168" },
    { name: "lon", label: "Longitude", type: "number", step: "any", required: true, min: -180, max: 180, placeholder: "-3.7038" },
  ],
  describe: (r, options) => ({
    icon: TYPE_ICONS[r.type] || "📍",
    title: r.name,
    subtitle: `${labelOf(options, "brands", r.brand)} · ${r.area} · ${r.delivery ? "🛵 delivery" : "🏪 pickup only"} · #${r.id}`,
  }),
  renderStats: (s) => [
    `Total: ${s.total}`,
    `🛵 Delivery: ${s.withDelivery}`,
    `🏪 Pickup only: ${s.pickupOnly}`,
    ...Object.entries(s.byType).map(([t, n]) => `${TYPE_ICONS[t] || ""} ${t}: ${n}`),
    ...Object.entries(s.byArea).map(([a, n]) => `📍 ${a}: ${n}`),
  ],
  links: [
    { to: "/dishes", label: "Manage dishes" },
    { to: "/search", label: "See them on the map" },
  ],
};

export default function RestaurantsPage() {
  return <CrudPage config={config} />;
}

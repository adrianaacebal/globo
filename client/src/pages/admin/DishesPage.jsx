// Manage dishes (admin). Rebuilt from public/dishes.html + js/dishes.js.
import CrudPage from "../../components/CrudPage.jsx";
import { labelOf } from "../../hooks/useOptions.js";

const CATEGORY_ICONS = { main: "🍽️", side: "🍟", drink: "🥤", dessert: "🍨" };
const euros = (n) => `${Number(n).toFixed(2)} €`;

const config = {
  endpoint: "/api/dishes",
  label: "dish",
  plural: "dishes",
  title: "Manage dishes",
  intro: "The menu of every brand. Every restaurant of a brand shares its dishes.",
  filters: [
    { name: "search", label: "Name", type: "search", placeholder: "e.g. pizza" },
    { name: "brand", label: "Brand", type: "select", options: "brands", all: "All brands" },
    { name: "category", label: "Category", type: "select", options: "categories", all: "All categories" },
    { name: "minPrice", label: "Min price (€)", type: "number", min: 0, step: "0.5" },
    { name: "maxPrice", label: "Max price (€)", type: "number", min: 0, step: "0.5" },
  ],
  fields: [
    { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, placeholder: "e.g. Tiramisu" },
    { name: "brand", label: "Brand", type: "select", options: "brands", required: true },
    { name: "category", label: "Category", type: "select", options: "categories", required: true },
    { name: "price", label: "Price (€)", type: "number", step: "0.01", required: true, min: 0.1, max: 500, placeholder: "4.50" },
  ],
  describe: (d, options) => ({
    icon: CATEGORY_ICONS[d.category] || "🍽️",
    title: `${d.name} — ${euros(d.price)}`,
    subtitle: `${labelOf(options, "brands", d.brand)} · ${d.category} · #${d.id}`,
  }),
  renderStats: (s) => [
    `Total: ${s.total}`,
    ...(s.total > 0 ? [`Average: ${euros(s.averagePrice)}`, `Cheapest: ${euros(s.minPrice)}`, `Most expensive: ${euros(s.maxPrice)}`] : []),
    ...Object.entries(s.byCategory).map(([c, g]) => `${CATEGORY_ICONS[c] || ""} ${c}: ${g.count}`),
  ],
  links: [
    { to: "/restaurants", label: "Manage restaurants" },
    { to: "/burgers", label: "See a menu" },
  ],
};

export default function DishesPage() {
  return <CrudPage config={config} />;
}

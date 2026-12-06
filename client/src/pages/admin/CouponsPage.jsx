// Manage coupons (admin only, also for reading: listing them would give the codes away).
import CrudPage from "../../components/CrudPage.jsx";
import { labelOf } from "../../hooks/useOptions.js";

const config = {
  endpoint: "/api/coupons",
  label: "coupon",
  title: "Manage coupons",
  intro: "Discount codes customers can type in the order page.",
  readRole: "admin",
  filters: [
    { name: "search", label: "Code", type: "search", placeholder: "e.g. GLOBO" },
    {
      name: "active",
      label: "Active",
      type: "select",
      all: "All",
      options: [
        { value: "true", label: "✅ Active" },
        { value: "false", label: "⛔ Inactive" },
      ],
    },
    { name: "orderType", label: "Valid for", type: "select", options: "couponOrderTypes", all: "Any" },
  ],
  fields: [
    { name: "code", label: "Code", required: true, minLength: 3, maxLength: 20, placeholder: "e.g. GLOBO20" },
    { name: "percent", label: "Discount (%)", type: "number", step: "1", required: true, min: 1, max: 90, placeholder: "20" },
    { name: "active", label: "Active", type: "checkbox", default: true },
    { name: "orderType", label: "Valid for", type: "select", options: "couponOrderTypes", required: true },
  ],
  describe: (c, options) => ({
    icon: c.active ? "🏷️" : "⛔",
    title: c.code,
    subtitle: `${c.percent}% off · ${labelOf(options, "couponOrderTypes", c.orderType).toLowerCase()} · ${c.active ? "active" : "inactive"} · #${c.id}`,
  }),
  renderStats: (s, options) => [
    `Total: ${s.total}`,
    `✅ Active: ${s.active}`,
    `Average discount: ${s.averagePercent}%`,
    ...Object.entries(s.byOrderType).map(([t, n]) => `${labelOf(options, "couponOrderTypes", t)}: ${n}`),
  ],
};

export default function CouponsPage() {
  return <CrudPage config={config} />;
}

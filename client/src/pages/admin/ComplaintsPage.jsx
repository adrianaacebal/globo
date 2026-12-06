// Manage complaints (admin only: they contain customers' emails).
import CrudPage from "../../components/CrudPage.jsx";
import { today } from "../../formUtils.js";
import { labelOf } from "../../hooks/useOptions.js";

const STATUS_ICONS = { open: "🔴", "in progress": "🟡", resolved: "🟢" };

const config = {
  endpoint: "/api/complaints",
  label: "complaint",
  title: "Manage complaints",
  intro: "Problems reported from the “Report a problem” form. Newest first.",
  readRole: "admin",
  filters: [
    { name: "search", label: "Name, email or text", type: "search" },
    { name: "status", label: "Status", type: "select", options: "complaintStatuses", all: "All statuses" },
    { name: "type", label: "Type", type: "select", options: "complaintTypes", all: "All types" },
    { name: "brand", label: "Brand", type: "select", options: "brands", all: "All brands" },
  ],
  fields: [
    { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, placeholder: "e.g. Lucía" },
    { name: "email", label: "Email", type: "email", required: true, maxLength: 100, placeholder: "lucia@example.com" },
    { name: "brand", label: "Restaurant", type: "select", options: "brands", required: true },
    { name: "type", label: "Type", type: "select", options: "complaintTypes", required: true },
    { name: "date", label: "Date", type: "date", required: true, max: today },
    { name: "message", label: "Message", type: "textarea", required: true, minLength: 10, maxLength: 1000, placeholder: "What happened? (at least 10 characters)" },
    { name: "status", label: "Status", type: "select", options: "complaintStatuses", emptyLabel: "Open (default)" },
  ],
  describe: (c, options) => ({
    icon: STATUS_ICONS[c.status] || "📋",
    title: `${labelOf(options, "complaintTypes", c.type)} — ${labelOf(options, "brands", c.brand)}`,
    subtitle: `${c.message} · ${c.name} (${c.email}) · ${c.date} · ${c.status} · #${c.id}`,
  }),
  renderStats: (s, options) => [
    `Total: ${s.total}`,
    ...Object.entries(s.byStatus).map(([st, n]) => `${STATUS_ICONS[st] || ""} ${st}: ${n}`),
    ...Object.entries(s.byType).map(([t, n]) => `${labelOf(options, "complaintTypes", t)}: ${n}`),
  ],
};

export default function ComplaintsPage() {
  return <CrudPage config={config} />;
}

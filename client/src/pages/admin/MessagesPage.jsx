// Manage contact messages (admin only).
import CrudPage from "../../components/CrudPage.jsx";

const STATUS_ICONS = { new: "🆕", read: "👀", answered: "✅" };
const SUBJECT_ICONS = { order: "🧾", restaurant: "🏪", account: "👤", other: "💬" };

const config = {
  endpoint: "/api/messages",
  label: "message",
  title: "Manage messages",
  intro: "Messages sent from the contact form. Newest first.",
  readRole: "admin",
  filters: [
    { name: "search", label: "Name, email or text", type: "search" },
    { name: "subject", label: "Subject", type: "select", options: "messageSubjects", all: "All subjects" },
    { name: "status", label: "Status", type: "select", options: "messageStatuses", all: "All statuses" },
  ],
  fields: [
    { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, placeholder: "e.g. Pedro" },
    { name: "email", label: "Email", type: "email", required: true, maxLength: 100, placeholder: "pedro@example.com" },
    { name: "subject", label: "Subject", type: "select", options: "messageSubjects", required: true },
    { name: "message", label: "Message", type: "textarea", required: true, minLength: 10, maxLength: 1000, placeholder: "At least 10 characters" },
    { name: "status", label: "Status", type: "select", options: "messageStatuses", emptyLabel: "New (default)" },
  ],
  describe: (m) => ({
    icon: STATUS_ICONS[m.status] || "💬",
    title: `${SUBJECT_ICONS[m.subject] || ""} ${m.subject} — ${m.name}`,
    subtitle: `${m.message} · ${m.email} · ${m.status} · #${m.id}`,
  }),
  renderStats: (s) => [
    `Total: ${s.total}`,
    ...Object.entries(s.byStatus).map(([st, n]) => `${STATUS_ICONS[st] || ""} ${st}: ${n}`),
    ...Object.entries(s.bySubject).map(([sub, n]) => `${SUBJECT_ICONS[sub] || ""} ${sub}: ${n}`),
  ],
};

export default function MessagesPage() {
  return <CrudPage config={config} />;
}

// "Report a problem": saved with POST /api/complaints (public).
import SendForm from "../components/SendForm.jsx";
import { today } from "../formUtils.js";
import { useAuth } from "../context/AuthContext.jsx";

const FIELDS = [
  { name: "name", label: "Name", required: true, minLength: 2, maxLength: 60, autoComplete: "name" },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 100, autoComplete: "email" },
  { name: "message", label: "Message", type: "textarea", rows: 5, required: true, minLength: 10, maxLength: 1000, placeholder: "What happened? (at least 10 characters)" },
  { name: "type", label: "Type of complaint", type: "select", options: "complaintTypes", required: true, emptyLabel: "Select a type" },
  { name: "brand", label: "Restaurant", type: "select", options: "brands", required: true, emptyLabel: "Select a restaurant" },
  { name: "date", label: "Date of the incident", type: "date", required: true, max: today },
];

export default function Complaint() {
  const { user } = useAuth();
  return (
    <main>
      <section>
        <h1>Report a Problem</h1>
        <SendForm
          key={user?.id ?? "guest"}
          fields={FIELDS}
          endpoint="/api/complaints"
          idPrefix="complaint"
          submitLabel="Submit Complaint"
          initialValues={user ? { name: user.name, email: user.email } : {}}
          renderSuccess={(c) => (
            <p>
              Your complaint has been submitted successfully! 🎉 Reference: <strong>#{c.id}</strong>
            </p>
          )}
        />
      </section>
    </main>
  );
}

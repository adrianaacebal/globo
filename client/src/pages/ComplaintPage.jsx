// ComplaintPage: "Report a problem" (antes complaint.html). Guarda con POST /api/complaints.
import SendForm from "../components/SendForm.jsx";

// La fecha del incidente no puede ser futura (la API tambien lo comprueba)
const today = () => new Date().toISOString().slice(0, 10);

export default function ComplaintPage() {
  return (
    <section>
      <h1>Report a Problem</h1>
      <SendForm
        endpoint="/complaints"
        fields={[
          { name: "name", label: "Name" },
          { name: "email", label: "Email", type: "email" },
          { name: "message", label: "Message", type: "textarea", placeholder: "What happened? (at least 10 characters)" },
          { name: "type", label: "Type of complaint", type: "select", options: "complaintTypes", placeholder: "Select a type" },
          { name: "brand", label: "Restaurant", type: "select", options: "brands", placeholder: "Select a restaurant" },
          { name: "date", label: "Date of the incident", type: "date", max: today() },
        ]}
        submitText="Submit Complaint"
        success={(c) => (
          <>
            Your complaint has been submitted successfully! 🎉 Reference: <strong>#{c.id}</strong>
          </>
        )}
        againText="Send another complaint"
      />
    </section>
  );
}

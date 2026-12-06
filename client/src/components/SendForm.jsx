// A public form that creates one record (contact message, complaint) and then shows a
// "thank you" box. Replaces public/js/sendForm.js.
import { useState } from "react";
import { api } from "../api.js";
import { Field } from "./FormFields.jsx";
import { clientErrors, emptyValues, formBody } from "../formUtils.js";

export default function SendForm({ fields, endpoint, submitLabel, idPrefix, renderSuccess, initialValues }) {
  const start = () => ({ ...emptyValues(fields), ...initialValues });
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [created, setCreated] = useState(null);

  function change(name, value) {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    const local = clientErrors(fields, values);
    setErrors(local);
    if (Object.keys(local).length) {
      setMessage("Please fix the fields marked in red.");
      return; // nothing is sent to the server
    }
    setSending(true);
    try {
      setCreated(await api(endpoint, { method: "POST", body: formBody(fields, values) }));
      setValues(start());
    } catch (err) {
      setErrors(err.fieldErrors ?? {});
      setMessage(err.message);
    } finally {
      setSending(false);
    }
  }

  if (created) {
    return (
      <div className="complaint-box">
        {renderSuccess(created)}
        <button type="button" onClick={() => setCreated(null)}>
          Send another one
        </button>
      </div>
    );
  }

  return (
    <form className="complaint-box" noValidate onSubmit={submit}>
      {fields.map((f) => (
        <Field key={f.name} field={f} idPrefix={idPrefix} value={values[f.name]} error={errors[f.name]} onChange={change} />
      ))}
      <p className="login-error" role="alert" hidden={!message}>
        {message}
      </p>
      <button type="submit" disabled={sending}>
        {sending ? "Sending..." : submitLabel}
      </button>
    </form>
  );
}

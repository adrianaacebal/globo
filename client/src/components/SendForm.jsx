// SendForm: formulario publico que guarda algo con POST (la queja y el mensaje de contacto).
// Version React de public/js/sendForm.js: cada error 400 sale debajo de su campo, y al
// guardarse se ensena el mensaje de exito con un boton para enviar otro.
//   fields: [{ name, label, type, options, placeholder, max }]  (options: lista de /api/options)
import { useState } from "react";
import { apiRequest } from "../api.js";
import { useOptions } from "../context/OptionsContext.jsx";
import FormField from "./FormField.jsx";

export default function SendForm({ endpoint, fields, submitText, success, againText }) {
  const options = useOptions();
  const empty = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [values, setValues] = useState(empty);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [saved, setSaved] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setError(null);
    setFieldErrors({});
    try {
      const created = await apiRequest("POST", endpoint, values);
      setSaved(created);
      setValues(empty);
    } catch (err) {
      setFieldErrors(err.fieldErrors ?? {});
      setError(Object.keys(err.fieldErrors ?? {}).length ? "Please fix the fields marked in red." : err.message);
    } finally {
      setSending(false);
    }
  }

  if (saved) {
    return (
      <div className="complaint-box">
        <p>{success(saved)}</p>
        <button type="button" onClick={() => setSaved(null)}>
          {againText}
        </button>
      </div>
    );
  }

  return (
    <form className="complaint-box" onSubmit={handleSubmit} noValidate>
      {fields.map((f) => (
        <FormField
          key={f.name}
          id={`${endpoint.slice(1)}-${f.name}`}
          label={f.label}
          type={f.type}
          options={options?.[f.options] ?? []}
          placeholder={f.placeholder}
          max={f.max}
          value={values[f.name]}
          onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
          error={fieldErrors[f.name]}
        />
      ))}
      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" disabled={sending}>
        {sending ? "Sending..." : submitText}
      </button>
    </form>
  );
}

<<<<<<< HEAD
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
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    } finally {
      setSending(false);
    }
  }

<<<<<<< HEAD
  if (created) {
    return (
      <div className="complaint-box">
        {renderSuccess(created)}
        <button type="button" onClick={() => setCreated(null)}>
          Send another one
=======
  if (saved) {
    return (
      <div className="complaint-box">
        <p>{success(saved)}</p>
        <button type="button" onClick={() => setSaved(null)}>
          {againText}
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
        </button>
      </div>
    );
  }

  return (
<<<<<<< HEAD
    <form className="complaint-box" noValidate onSubmit={submit}>
      {fields.map((f) => (
        <Field key={f.name} field={f} idPrefix={idPrefix} value={values[f.name]} error={errors[f.name]} onChange={change} />
      ))}
      <p className="login-error" role="alert" hidden={!message}>
        {message}
      </p>
      <button type="submit" disabled={sending}>
        {sending ? "Sending..." : submitLabel}
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      </button>
    </form>
  );
}

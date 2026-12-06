// FormField: etiqueta + campo + el error de ese campo debajo (el mensaje 400 de la API).
//   type: "text" | "email" | "password" | "number" | "date" | "search" | "select" | "textarea" | "checkbox"
//   options (solo select): [{ value, label }] y placeholder: el texto de la opcion vacia
// aria-invalid pinta el borde en rojo (styles.css) y aria-describedby hace que el lector
// de pantalla lea el error al llegar al campo.
export default function FormField({ id, label, error, type = "text", options = [], placeholder, ...props }) {
  const errorId = `${id}-error`;
  const a11y = {
    id,
    "aria-invalid": error ? "true" : undefined,
    "aria-describedby": error ? errorId : undefined,
  };

  let control;
  if (type === "select") {
    control = (
      <select {...a11y} {...props}>
        <option value="">{placeholder ?? "Select…"}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else if (type === "textarea") {
    control = <textarea rows={4} placeholder={placeholder} {...a11y} {...props} />;
  } else if (type === "checkbox") {
    // La casilla va dentro de su etiqueta, como en las paginas de la Practica 1
    return (
      <>
        <label className="check-label">
          <input type="checkbox" {...a11y} {...props} /> {label}
        </label>
        <p id={errorId} className="field-error">
          {error}
        </p>
      </>
    );
  } else {
    control = <input type={type} placeholder={placeholder} {...a11y} {...props} />;
  }

  return (
    <>
      <label htmlFor={id}>{label}</label>
      {control}
      <p id={errorId} className="field-error" role={error ? "alert" : undefined}>
        {error}
      </p>
    </>
  );
}

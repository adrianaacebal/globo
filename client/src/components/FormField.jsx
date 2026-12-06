// FormField: etiqueta + input + el error de ese campo debajo (el mensaje 400 de la API).
// aria-invalid pinta el borde en rojo (styles.css) y aria-describedby hace que el lector
// de pantalla lea el error al llegar al campo.
export default function FormField({ id, label, error, ...inputProps }) {
  const errorId = `${id}-error`;
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={error ? "true" : undefined} aria-describedby={error ? errorId : undefined} {...inputProps} />
      <p id={errorId} className="field-error" role={error ? "alert" : undefined}>
        {error}
      </p>
    </>
  );
}

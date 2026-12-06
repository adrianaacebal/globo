// Helpers of the forms (no JSX): client-side checks, the body to send, empty values.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// The same quick checks Practice 1 did in the browser before sending anything.
// The server checks everything again; this only saves a round trip.
export function clientErrors(fields, values) {
  const errors = {};
  for (const f of fields) {
    if (f.type === "checkbox") continue;
    const value = String(values[f.name] ?? "").trim();
    if (value === "") {
      if (f.required) errors[f.name] = `${f.label} is required`;
      continue;
    }
    if (f.minLength && value.length < f.minLength) errors[f.name] = `${f.label} must have at least ${f.minLength} characters`;
    else if (f.type === "email" && !EMAIL_RE.test(value)) errors[f.name] = `${f.label} must be a valid email`;
    else if (f.type === "number") {
      const n = Number(value);
      if (!Number.isFinite(n)) errors[f.name] = `${f.label} must be a number`;
      else if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) {
        errors[f.name] = `${f.label} must be between ${f.min} and ${f.max}`;
      }
    } else if (f.type === "date" && f.max && value > (typeof f.max === "function" ? f.max() : f.max)) {
      errors[f.name] = `${f.label} cannot be in the future`;
    }
  }
  return errors;
}

// Body to send: checkboxes as true/false, the rest trimmed, empty fields left out.
export function formBody(fields, values) {
  const body = {};
  for (const f of fields) {
    const value = values[f.name];
    if (f.type === "checkbox") body[f.name] = Boolean(value);
    else if (String(value ?? "").trim() !== "") body[f.name] = String(value).trim();
  }
  return body;
}

// Starting values of a form: "" for text, the default for checkboxes.
export function emptyValues(fields) {
  return Object.fromEntries(fields.map((f) => [f.name, f.type === "checkbox" ? f.default ?? false : f.default ?? ""]));
}

export const today = () => new Date().toISOString().slice(0, 10);

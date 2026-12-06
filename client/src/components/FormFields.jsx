// =====================================================================================
// Form fields described by a config, shared by the admin pages and the public forms.
//   { name, label, type: "text"|"email"|"number"|"date"|"textarea"|"select"|"checkbox"|"search",
//     required, minLength, maxLength, min, max, step, placeholder,
//     options: "brands" (a list of GET /api/options) | [{ value, label }] |
//              { endpoint: "/api/restaurants", toOption: (r) => ({ value, label }) } }
// Each field shows its 400 message right under it (errors = { field: message }).
// =====================================================================================
import { useFetch } from "../hooks/useFetch.js";
import { useOptions } from "../hooks/useOptions.js";

export function FieldError({ message }) {
  return <p className="field-error">{message || ""}</p>;
}

// The options of a <select>, wherever they come from. Always loaded from the API, except the
// small yes/no lists that are not data (e.g. "Home delivery / Pickup only").
function useSelectOptions(source) {
  const { options } = useOptions();
  const remote = useFetch(source && source.endpoint ? source.endpoint : null);
  if (Array.isArray(source)) return source;
  if (typeof source === "string") return options?.[source] ?? [];
  if (source?.endpoint) return (remote.data ?? []).map(source.toOption);
  return [];
}

function SelectInput({ field, id, value, onChange, invalid, emptyLabel }) {
  const list = useSelectOptions(field.options);
  return (
    <select id={id} name={field.name} value={value ?? ""} onChange={onChange} aria-invalid={invalid || undefined}>
      <option value="">{emptyLabel}</option>
      {list.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Field({ field, idPrefix, value, error, onChange, disabled }) {
  const id = `${idPrefix}-${field.name}`;
  const invalid = Boolean(error);
  const handle = (event) => {
    const { type, checked, value: raw } = event.target;
    onChange(field.name, type === "checkbox" ? checked : raw);
  };

  if (field.type === "checkbox") {
    return (
      <>
        <label className="check-label" htmlFor={id}>
          <input type="checkbox" id={id} name={field.name} checked={Boolean(value)} onChange={handle} disabled={disabled} /> {field.label}
        </label>
        <FieldError message={error} />
      </>
    );
  }

  const common = {
    id,
    name: field.name,
    value: value ?? "",
    onChange: handle,
    placeholder: field.placeholder,
    maxLength: field.maxLength,
    disabled,
    "aria-invalid": invalid || undefined,
  };

  let input;
  if (field.type === "select") {
    input = <SelectInput field={field} id={id} value={value} onChange={handle} invalid={invalid} emptyLabel={field.emptyLabel ?? `Select ${field.label.toLowerCase()}`} />;
  } else if (field.type === "textarea") {
    input = <textarea rows={field.rows ?? 4} {...common} />;
  } else {
    input = (
      <input
        type={field.type ?? "text"}
        min={field.min}
        max={typeof field.max === "function" ? field.max() : field.max}
        step={field.step}
        autoComplete={field.autoComplete ?? (field.type === "search" ? "off" : undefined)}
        {...common}
      />
    );
  }

  return (
    <>
      <label htmlFor={id}>{field.label}</label>
      {input}
      <FieldError message={error} />
    </>
  );
}

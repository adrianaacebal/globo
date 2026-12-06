// =====================================================================================
// ResourcePage  ->  la pagina de gestion de un recurso (restaurantes, platos, pedidos...)
// =====================================================================================
// Es la version React de public/js/crud.js. Lo que cambia de un recurso a otro esta en
// src/resources.js (campos, filtros, como se ensena cada fila, estadisticas, permisos).
//   - Filtros: se mandan al servidor (?search=&brand=...), que filtra en SQL. Espera 300 ms
//     a que se deje de escribir (useRef guarda el temporizador entre renders).
//   - Lista y /stats: con useFetch, que tiene los estados de carga y error.
//   - Formulario: crear (POST) o editar (PUT); cada error 400 sale debajo de su campo.
//   - Solo se ensena lo que el usuario puede hacer (canCreate / canChange de resources.js);
//     aun asi, quien decide de verdad es la API (401 / 403).
// =====================================================================================
import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api.js";
import useFetch from "../hooks/useFetch.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useOptions } from "../context/OptionsContext.jsx";
import FormField from "../components/FormField.jsx";

// ?brand=sushita&search=gran  (sin los filtros vacios)
function queryString(values) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (String(value).trim() !== "") params.append(key, String(value).trim());
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

// Valores iniciales del formulario: "" en cada campo y true en las casillas
const emptyForm = (fields) =>
  Object.fromEntries(fields.map((f) => [f.name, f.type === "checkbox" ? (f.default ?? true) : (f.default ?? "")]));

// Las opciones de un <select>: una lista de /api/options, la de una relacion
// (restaurantes o repartidores de la API) o una lista escrita en resources.js
function useSelectOptions(config) {
  const options = useOptions();
  const needs = [...config.fields, ...config.filters].map((f) => f.options);
  const restaurants = useFetch(needs.includes("restaurants") ? "/restaurants" : null);
  const riders = useFetch(needs.includes("riders") ? "/riders" : null);
  return (spec) => {
    if (Array.isArray(spec)) return spec;
    if (spec === "restaurants") return (restaurants.data ?? []).map((r) => ({ value: String(r.id), label: `${r.name} (#${r.id})` }));
    if (spec === "riders") return (riders.data ?? []).map((r) => ({ value: String(r.id), label: `${r.name} (#${r.id})` }));
    return options?.[spec] ?? [];
  };
}

export default function ResourcePage({ config }) {
  const { user } = useAuth();
  const optionsFor = useSelectOptions(config);
  const allOptions = useOptions();
  const plural = config.plural ?? `${config.label}s`;
  const canCreate = config.canCreate(user);

  // ---- Filtros y lista ----
  const emptyFilters = Object.fromEntries(config.filters.map((f) => [f.name, ""]));
  const [filters, setFilters] = useState(emptyFilters);
  const [query, setQuery] = useState("");
  const timer = useRef(null);
  const list = useFetch(`${config.endpoint}${query}`);
  const stats = useFetch(`${config.endpoint}/stats${query}`);

  function changeFilter(name, value) {
    const next = { ...filters, [name]: value };
    setFilters(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setQuery(queryString(next)), 300);
  }
  function clearFilters() {
    clearTimeout(timer.current);
    setFilters(emptyFilters);
    setQuery("");
  }
  // Al salir de la pagina no debe quedar un temporizador pendiente
  useEffect(() => () => clearTimeout(timer.current), []);

  // ---- Formulario ----
  const [values, setValues] = useState(() => emptyForm(config.fields));
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState(null); // { kind: "ok" | "error", text }
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  function resetForm() {
    setValues(emptyForm(config.fields));
    setEditingId(null);
    setFieldErrors({});
  }

  function startEdit(item) {
    setValues(
      Object.fromEntries(
        config.fields.map((f) => [f.name, f.type === "checkbox" ? item[f.name] === true : String(item[f.name] ?? "")])
      )
    );
    setEditingId(item.id);
    setFieldErrors({});
    setMessage(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // El body: las casillas como true/false; los campos vacios no se mandan
  function body() {
    const result = {};
    for (const f of config.fields) {
      const value = values[f.name];
      if (f.type === "checkbox") result[f.name] = value;
      else if (String(value).trim() !== "") result[f.name] = String(value).trim();
    }
    return result;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setMessage(null);
    try {
      const saved = editingId
        ? await apiRequest("PUT", `${config.endpoint}/${editingId}`, body())
        : await apiRequest("POST", config.endpoint, body());
      const title = config.describe(saved, allOptions).title;
      setMessage({ kind: "ok", text: `"${title}" was ${editingId ? "updated" : "added"} (id ${saved.id}).` });
      resetForm();
      list.reload();
      stats.reload();
    } catch (err) {
      setFieldErrors(err.fieldErrors ?? {});
      const shown = Object.keys(err.fieldErrors ?? {}).filter((k) => config.fields.some((f) => f.name === k));
      setMessage({ kind: "error", text: shown.length ? "Please fix the fields marked in red." : err.message });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${config.describe(item, allOptions).title}"?`)) return;
    try {
      await apiRequest("DELETE", `${config.endpoint}/${item.id}`);
      if (editingId === item.id) resetForm();
      list.reload();
      stats.reload();
    } catch (err) {
      // p. ej. 409: un restaurante con pedidos no se puede borrar
      window.alert(err.message);
    }
  }

  // ---- Lo que se ensena en la lista: cargando, error, vacia o las filas ----
  const items = list.data ?? [];
  let state;
  // Al recargar (despues de guardar o borrar) se sigue ensenando la lista anterior hasta que
  // llega la nueva; "Loading..." solo sale la primera vez o al cambiar los filtros.
  if (list.loading && !list.data) state = "Loading...";
  else if (list.error) state = list.error.status === 400 ? "Please check the filters." : list.error.message;
  else if (items.length === 0) state = `No ${plural} match these filters.`;
  else state = `${items.length} ${items.length === 1 ? config.label : plural} found.`;

  const article = /^[aeiou]/.test(config.label) ? "an" : "a";

  return (
    <section>
      <h1>{config.title}</h1>
      <p>{config.intro}</p>

      {/* Filtros: el servidor filtra (WHERE ... LIKE ?), aqui solo se manda la query */}
      <form className="search-box" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="filter-grid">
          {config.filters.map((f) => (
            <div key={f.name}>
              <FormField
                id={`f-${f.name}`}
                label={f.label}
                type={f.type}
                options={optionsFor(f.options)}
                placeholder={f.placeholder}
                value={filters[f.name]}
                onChange={(e) => changeFilter(f.name, e.target.value)}
                error={list.error?.fieldErrors?.[f.name]}
                min={f.min}
                autoComplete="off"
              />
            </div>
          ))}
        </div>
        <button type="button" className="link-button" onClick={clearFilters}>
          Clear filters
        </button>
      </form>

      {/* Estadisticas de GET /stats con los mismos filtros */}
      {stats.data && (
        <ul className="stats-chips" aria-label="Statistics">
          {config.stats(stats.data, allOptions).map((chip) => (
            <li key={chip}>{chip}</li>
          ))}
        </ul>
      )}

      <div className="admin-layout">
        <div>
          <p className="list-state" role="status">
            {state}
          </p>
          {!list.error && (
            <ul className="admin-list">
              {items.map((item) => {
                const info = config.describe(item, allOptions);
                const canChange = config.canChange(user, item);
                return (
                  <li key={item.id}>
                    <span className="cat-icon">{info.icon}</span>
                    <div>
                      <strong>{info.title}</strong>
                      <small>{info.subtitle}</small>
                    </div>
                    {canChange && (
                      <div className="admin-actions">
                        <button type="button" onClick={() => startEdit(item)}>
                          Edit
                        </button>
                        <button type="button" className="danger" onClick={() => handleDelete(item)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {canCreate || editingId ? (
          <form ref={formRef} className="login-box admin-form" onSubmit={handleSubmit} noValidate>
            <h2>{editingId ? `Edit ${config.label} #${editingId}` : `Add ${article} ${config.label}`}</h2>
            {config.fields.map((f) => (
              <FormField
                key={f.name}
                id={`v-${f.name}`}
                label={f.label}
                type={f.type}
                options={optionsFor(f.options)}
                placeholder={f.placeholder}
                min={f.min}
                max={f.max}
                step={f.step}
                {...(f.type === "checkbox"
                  ? { checked: values[f.name], onChange: (e) => setValues({ ...values, [f.name]: e.target.checked }) }
                  : { value: values[f.name], onChange: (e) => setValues({ ...values, [f.name]: e.target.value }) })}
                error={fieldErrors[f.name]}
              />
            ))}
            {message && (
              <p className={message.kind === "ok" ? "form-ok" : "login-error"} role="alert">
                {message.text}
              </p>
            )}
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Save changes" : `Add ${config.label}`}
            </button>
            {editingId && (
              <button type="button" className="link-button" onClick={resetForm}>
                Cancel editing
              </button>
            )}
          </form>
        ) : (
          // Quien no puede crear no ve el formulario: se le explica por que
          <div className="login-box">
            <p>{config.cannotCreate(user)}</p>
          </div>
        )}
      </div>
    </section>
  );
}

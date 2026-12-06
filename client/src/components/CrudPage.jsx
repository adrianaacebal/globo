// =====================================================================================
// CrudPage -> the React version of public/js/crud.js. One component for every admin page:
// filters (sent to the server), /stats chips, the list (loading / error / empty states)
// and the create/edit form with the 400 messages next to each field.
//
// Hooks used here:
//   useState    -> filter values
//   useFetch    -> custom hook: loads the list and the stats again whenever a filter changes
//   useDebounce -> custom hook: waits 300 ms after the last key before asking the server
//   useReducer  -> the create/edit form: every change of its state is one named action
//   useRef      -> the <form> element, to scroll to it and focus it when "Edit" is pressed
//   useAuth     -> useContext(AuthContext): hide what the current user may not do
// =====================================================================================
import { useReducer, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useDebounce } from "../hooks/useDebounce.js";
import { useFetch } from "../hooks/useFetch.js";
import { useOptions } from "../hooks/useOptions.js";
import { Field } from "./FormFields.jsx";
import { clientErrors, emptyValues, formBody } from "../formUtils.js";

// ---- The form state, handled by a reducer ----
// state = { editingId, values, errors, message, messageKind, saving }
function formReducer(state, action) {
  switch (action.type) {
    case "reset":
      return { editingId: null, values: emptyValues(action.fields), errors: {}, message: action.message ?? "", messageKind: "ok", saving: false };
    case "edit": {
      const values = {};
      for (const f of action.fields) {
        const v = action.item[f.name];
        values[f.name] = f.type === "checkbox" ? v === true : v === null || v === undefined ? "" : String(v);
      }
      return { editingId: action.item.id, values, errors: {}, message: "", messageKind: "ok", saving: false };
    }
    case "change": {
      const errors = { ...state.errors };
      delete errors[action.name]; // the user is fixing it
      return { ...state, values: { ...state.values, [action.name]: action.value }, errors };
    }
    case "saving":
      return { ...state, saving: true, errors: {}, message: "" };
    case "failed":
      return { ...state, saving: false, errors: action.errors ?? {}, message: action.message, messageKind: "error" };
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

const article = (word) => (/^[aeiou]/.test(word) ? "an" : "a");

export default function CrudPage({ config }) {
  const { user, isAdmin, checking } = useAuth();
  const { options } = useOptions();
  const plural = config.plural ?? `${config.label}s`;
  const canRead = config.readRole !== "admin" || isAdmin;
  const canCreate = config.canCreate ? config.canCreate(user) : isAdmin;
  const canChange = (item) => (config.canChange ? config.canChange(item, user) : isAdmin);
  const fields = config.fields.filter((f) => !f.visible || f.visible(user));

  // ---- Filters -> list + stats (filtered on the server) ----
  const [filters, setFilters] = useState(() => emptyValues(config.filters));
  const query = useDebounce(filters, 300);
  const list = useFetch(canRead ? config.endpoint : null, query);
  const stats = useFetch(canRead ? `${config.endpoint}/stats` : null, query);
  const filterErrors = list.error?.fieldErrors ?? {};

  // ---- Form (create with POST, edit with PUT) ----
  const [form, dispatch] = useReducer(formReducer, config.fields, (all) => formReducer(null, { type: "reset", fields: all }));
  const formRef = useRef(null);
  const reloadAll = () => {
    list.reload();
    stats.reload();
  };

  function startEdit(item) {
    dispatch({ type: "edit", item, fields: config.fields });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    formRef.current?.querySelector("input, select, textarea")?.focus({ preventScroll: true });
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${config.describe(item, options).title}"?`)) return;
    try {
      await api(`${config.endpoint}/${item.id}`, { method: "DELETE" });
      if (form.editingId === item.id) dispatch({ type: "reset", fields: config.fields });
    } catch (err) {
      if (err.status !== 404) window.alert(err.message); // 404: someone deleted it already
    }
    reloadAll();
  }

  async function submit(event) {
    event.preventDefault();
    const local = clientErrors(fields, form.values);
    if (Object.keys(local).length) {
      dispatch({ type: "failed", errors: local, message: "Please fix the fields marked in red." });
      return;
    }
    const editing = form.editingId;
    dispatch({ type: "saving" });
    try {
      // Fields hidden from this user still travel with their value (e.g. "verified" for a customer).
      const saved = await api(editing ? `${config.endpoint}/${editing}` : config.endpoint, {
        method: editing ? "PUT" : "POST",
        body: formBody(config.fields, form.values),
      });
      const title = config.describe(saved, options).title;
      dispatch({ type: "reset", fields: config.fields, message: `"${title}" was ${editing ? "updated" : "added"} (id ${saved.id}).` });
      reloadAll();
    } catch (err) {
      const fieldErrors = err.fieldErrors ?? {};
      const known = new Set(fields.map((f) => f.name));
      const other = (err.errors ?? []).filter((e) => !known.has(e.field)).map((e) => e.message);
      dispatch({ type: "failed", errors: fieldErrors, message: other.join(" ") || err.message });
    }
  }

  // ---- Not allowed to see this page ----
  if (!canRead) {
    return (
      <main>
        <section>
          <h1>{config.title}</h1>
          <div className="complaint-box">
            <p>🔒 {checking ? "Checking your session..." : "This page is only for administrators."}</p>
            {!checking && (
              <p>
                {user ? "Your account cannot manage this resource. " : ""}
                <Link to="/login">Log in with an admin account</Link>.
              </p>
            )}
          </div>
        </section>
      </main>
    );
  }

  // ---- Text above the list: loading / error / empty / count ----
  let listState = "";
  if (list.loading && !list.data) listState = "Loading...";
  else if (list.error) listState = list.error.status === 400 ? "Please check the filters." : list.error.message;
  else if (list.data?.length === 0) listState = `No ${plural} match these filters.`;
  else if (list.data) listState = `${list.data.length} ${list.data.length === 1 ? config.label : plural} found.`;

  return (
    <main>
      <section>
        <h1>{config.title}</h1>
        <p>{config.intro}</p>

        <form className="search-box" role="search" onSubmit={(e) => e.preventDefault()}>
          <div className="filter-grid">
            {config.filters.map((f) => (
              <div key={f.name}>
                <Field
                  field={{ emptyLabel: f.all, ...f }}
                  idPrefix="f"
                  value={filters[f.name]}
                  error={filterErrors[f.name]}
                  onChange={(name, value) => setFilters((prev) => ({ ...prev, [name]: value }))}
                />
              </div>
            ))}
          </div>
          <button type="button" className="link-button" onClick={() => setFilters(emptyValues(config.filters))}>
            Clear filters
          </button>
        </form>

        {stats.data && (
          <ul className="stats-chips" aria-label="Statistics">
            {config.renderStats(stats.data, options).map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        )}

        <div className={canCreate || form.editingId ? "admin-layout" : "admin-layout admin-layout-single"}>
          <div>
            <p className="list-state" role="status" hidden={!listState}>
              {listState}
            </p>
            <ul className="admin-list">
              {(list.error ? [] : list.data ?? []).map((item) => {
                const info = config.describe(item, options);
                return (
                  <li key={item.id}>
                    <span className="cat-icon">{info.icon}</span>
                    <div>
                      <strong>{info.title}</strong>
                      <small>{info.subtitle}</small>
                    </div>
                    {canChange(item) && (
                      <div className="admin-actions">
                        <button type="button" onClick={() => startEdit(item)}>
                          Edit
                        </button>
                        <button type="button" className="danger" onClick={() => remove(item)}>
                          Delete
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {(canCreate || form.editingId) && (
            <form ref={formRef} className="login-box admin-form" noValidate onSubmit={submit}>
              <h2>{form.editingId ? `Edit ${config.label} #${form.editingId}` : `Add ${article(config.label)} ${config.label}`}</h2>
              {fields.map((f) => (
                <Field
                  key={f.name}
                  field={f}
                  idPrefix="form"
                  value={form.values[f.name]}
                  error={form.errors[f.name]}
                  onChange={(name, value) => dispatch({ type: "change", name, value })}
                />
              ))}
              <p className={form.messageKind === "ok" ? "form-ok" : "login-error"} role="alert" hidden={!form.message}>
                {form.message}
              </p>
              <button type="submit" disabled={form.saving}>
                {form.saving ? "Saving..." : form.editingId ? "Save changes" : `Add ${config.label}`}
              </button>
              {form.editingId && (
                <button type="button" className="link-button" onClick={() => dispatch({ type: "reset", fields: config.fields })}>
                  Cancel editing
                </button>
              )}
            </form>
          )}
          {!canCreate && !form.editingId && config.loginHint && !user && (
            <p className="login-hint">
              <Link to="/login">Log in</Link> {config.loginHint}
            </p>
          )}
        </div>

        {config.links && (
          <div className="hero-actions">
            {config.links.map((l, i) => (
              <Link key={l.to} className={i === 0 ? "btn btn-primary" : "btn btn-secondary"} to={l.to}>
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}


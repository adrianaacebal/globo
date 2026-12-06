// =====================================================================================
// models/helpers.js -> small pieces every model shares.
// =====================================================================================
// SAFETY RULE: table and column names are only ever written here in the code (never taken
// from the request); every VALUE that comes from outside goes through a ? placeholder.
// better-sqlite3 sends the values separately from the SQL text, so a value like
// "x' OR 1=1 --" is just text and can never change the query.
// =====================================================================================
const { normalize } = require("../utils");

// SQLite stores booleans as 0/1. toBool turns them back into true/false for the JSON.
const toBool = (v) => v === 1;
// toInt turns a JS boolean filter into 0/1 (and keeps undefined = "no filter").
const toInt = (v) => (v === undefined ? undefined : v ? 1 : 0);

// Value for "unaccent(column) LIKE ?": normalize already removes %, _ and every symbol.
const likeNormalized = (search) => (search ? `%${normalize(search)}%` : undefined);

// Value for "column LIKE ? ESCAPE '\'" when the text is compared as it is:
// %, _ and \ typed by the user are escaped so they are matched literally.
const likeContains = (text) => (text ? `%${String(text).replace(/[\%_]/g, (c) => "\\" + c)}%` : undefined);

// buildWhere([[sqlFragment, value], ...]) keeps only the conditions whose value is not
// undefined (a filter that was not sent) and joins them with AND.
// A fragment with several ? takes an array of values.
//   buildWhere([["brand = ?", "sushita"], ["area = ?", undefined]])
//   -> { where: "WHERE brand = ?", params: ["sushita"] }
function buildWhere(conditions) {
  const used = conditions.filter(([, value]) => value !== undefined);
  return {
    where: used.length ? "WHERE " + used.map(([sql]) => sql).join(" AND ") : "",
    params: used.flatMap(([, value]) => (Array.isArray(value) ? value : [value])),
  };
}

// countBy(db, "restaurants", "area", where, params) -> { Centro: 6, Retiro: 4, ... }
// One GROUP BY query; table and column are fixed names chosen by the model.
function countBy(db, table, column, where, params) {
  const rows = db
    .prepare(`SELECT ${column} AS k, COUNT(*) AS n FROM ${table} ${where} GROUP BY ${column} ORDER BY ${column}`)
    .all(...params);
  return Object.fromEntries(rows.map((r) => [r.k, r.n]));
}

// createCrud(db, table, fields) builds the methods that are the same for every resource.
// fields maps the JSON name to its column:  { restaurantId: { col: "restaurant_id" }, ... }
//   bool: true      -> stored as 0/1, returned as true/false
//   readOnly: true  -> returned in the JSON but never changed by replace/update (PUT/PATCH)
// The methods keep the names the controllers already used with the Practice 1 store:
//   all, findById, create, replace, update, remove  (+ toApi to turn a row into JSON).
function createCrud(db, table, fields) {
  const entries = Object.entries(fields);

  function toApi(row) {
    if (!row) return null;
    const item = { id: row.id };
    for (const [key, f] of entries) item[key] = f.bool ? toBool(row[f.col]) : row[f.col];
    return item;
  }

  // Turns { name: "x", delivery: true } into the column names and values to write.
  function columnsAndValues(data, { onlyWritable }) {
    const cols = [];
    const values = [];
    for (const [key, f] of entries) {
      if (data[key] === undefined || (onlyWritable && f.readOnly)) continue;
      cols.push(f.col);
      values.push(f.bool ? toInt(data[key]) : data[key]);
    }
    return { cols, values };
  }

  function findById(id) {
    return toApi(db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id));
  }

  return {
    toApi,
    findById,

    all() {
      return db.prepare(`SELECT * FROM ${table} ORDER BY id`).all().map(toApi);
    },

    // INSERT -> returns the new row (with the id SQLite gave it). An id in data is ignored.
    create(data) {
      const { cols, values } = columnsAndValues(data, { onlyWritable: false });
      const marks = cols.map(() => "?").join(", ");
      const info = db.prepare(`INSERT INTO ${table} (${cols.join(", ")}) VALUES (${marks})`).run(...values);
      return findById(info.lastInsertRowid);
    },

    // PUT: every writable column is set; a field that is not sent becomes NULL.
    replace(id, data) {
      const full = {};
      for (const [key, f] of entries) if (!f.readOnly) full[key] = data[key] === undefined ? null : data[key];
      const { cols, values } = columnsAndValues(full, { onlyWritable: true });
      const sets = cols.map((c) => `${c} = ?`).join(", ");
      const info = db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ?`).run(...values, id);
      return info.changes ? findById(id) : null;
    },

    // PATCH: only the columns that were sent change.
    update(id, changes) {
      const { cols, values } = columnsAndValues(changes, { onlyWritable: true });
      if (cols.length === 0) return findById(id);
      const sets = cols.map((c) => `${c} = ?`).join(", ");
      const info = db.prepare(`UPDATE ${table} SET ${sets} WHERE id = ?`).run(...values, id);
      return info.changes ? findById(id) : null;
    },

    // DELETE -> true if a row was deleted, false if there was none with that id.
    remove(id) {
      return db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id).changes > 0;
    },
  };
}

module.exports = { toBool, toInt, likeNormalized, likeContains, buildWhere, countBy, createCrud };

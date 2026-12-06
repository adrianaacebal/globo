// =====================================================================================
// sql.js  ->  pieces that every model shares.
// =====================================================================================
// crud(db, table, fields, booleans) builds the seven methods that store.js had
// (all, findById, create, replace, update, remove) for one table, so that the
// controllers keep calling the same names.
//
//   fields:   { nameInTheApi: "column_in_the_table" }, e.g. { restaurantId: "restaurant_id" }
//   booleans: the fields stored as 0/1 that the API shows as true/false.
//
// SAFETY: table and column names come only from these fixed objects written in the
// models, never from the request. Every VALUE goes through a ? placeholder, so text
// typed by a user is always data, never SQL.
// =====================================================================================
const { normalize } = require("../utils");

// Value for the database: true/false -> 1/0, everything else as it is.
const toDb = (value) => (typeof value === "boolean" ? (value ? 1 : 0) : value);

// "%chamberi%": the ? of  normalize(column) LIKE ?  for a search text.
// normalize only leaves a-z and 0-9, so the text can never contain % or _.
const searchParam = (text) => `%${normalize(text)}%`;

// Joins the conditions of a filter into " WHERE a = ? AND b = ?" (or "" if there are none).
// conditions: [["brand = ?", "sushita"], ["delivery = ?", 1]]
function where(conditions) {
  return {
    sql: conditions.length ? ` WHERE ${conditions.map(([condition]) => condition).join(" AND ")}` : "",
    params: conditions.map(([, value]) => toDb(value)),
  };
}

// { burger: 8, pizza: 8 }: how many rows of each value of a column, in the same order
// as countBy in Practice 1 (the value seen first, first).
function countGroups(db, table, column, filter) {
  const rows = db
    .prepare(`SELECT ${column} AS value, COUNT(*) AS n FROM ${table}${filter.sql} GROUP BY ${column} ORDER BY MIN(id)`)
    .all(...filter.params);
  return Object.fromEntries(rows.map((row) => [row.value, row.n]));
}

function crud(db, table, fields, booleans = []) {
  const select = `SELECT id, ${Object.entries(fields)
    .map(([field, column]) => (field === column ? column : `${column} AS ${field}`))
    .join(", ")} FROM ${table}`;

  // A row of the table -> the object the API answers with (0/1 -> false/true).
  const fromRow = (row) => {
    if (!row) return null;
    for (const field of booleans) row[field] = row[field] === 1;
    return row;
  };

  // The fields of data that are columns of this table, as [column, value] pairs.
  // Anything else (an id sent by the client, an unknown field) is left out.
  const columnsOf = (data) =>
    Object.entries(fields)
      .filter(([field]) => data[field] !== undefined)
      .map(([field, column]) => [column, toDb(data[field])]);

  const findById = (id) => fromRow(db.prepare(`${select} WHERE id = ?`).get(id));

  function setColumns(id, data) {
    const pairs = columnsOf(data);
    if (pairs.length === 0) return findById(id);
    const info = db
      .prepare(`UPDATE ${table} SET ${pairs.map(([column]) => `${column} = ?`).join(", ")} WHERE id = ?`)
      .run(...pairs.map(([, value]) => value), id);
    return info.changes ? findById(id) : null;
  }

  return {
    select,
    fromRow,
    // Every row (GET without filters).
    all: () => db.prepare(`${select} ORDER BY id`).all().map(fromRow),
    // One row, or null if that id does not exist.
    findById,
    // INSERT; the id is chosen by SQLite. Returns the new row.
    create(data) {
      const pairs = columnsOf(data);
      const info = db
        .prepare(`INSERT INTO ${table} (${pairs.map(([column]) => column).join(", ")}) VALUES (${pairs.map(() => "?").join(", ")})`)
        .run(...pairs.map(([, value]) => value));
      return findById(info.lastInsertRowid);
    },
    // PUT: every field (the validator sends them all). null if the id does not exist.
    replace: (id, data) => setColumns(id, data),
    // PATCH: only the fields that came. null if the id does not exist.
    update: (id, changes) => setColumns(id, changes),
    // DELETE: true if a row was deleted, false if there was none with that id.
    remove: (id) => db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id).changes > 0,
  };
}

module.exports = { crud, where, countGroups, searchParam, toDb };

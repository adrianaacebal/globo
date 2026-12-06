// =====================================================================================
// db/connection.js -> OPENS THE DATABASE ONCE and shares it with the whole app.
// =====================================================================================
// Node caches every module: the first require("./db/connection") runs this file and the
// next ones get the same `db` object, so the SQLite file is opened only one time.
//
// DATABASE_FILE comes from .env (see .env.example). The special value ":memory:" (used by
// the tests) creates a throw-away database in RAM, which is migrated and seeded right away.
// =====================================================================================
const path = require("path");
const Database = require("better-sqlite3");
const { normalize } = require("../utils");

const file = process.env.DATABASE_FILE || "./app.db";
const inMemory = file === ":memory:";

// The path is resolved from the folder where npm runs (the project root).
const db = new Database(inMemory ? ":memory:" : path.resolve(file));

// SQLite does NOT check foreign keys unless this is switched on, once per connection.
db.pragma("foreign_keys = ON");

// unaccent(text): the same normalize() the API used in Practice 1 ("Chamberí" -> "chamberi",
// "McDonald's" -> "mcdonalds"), registered as an SQL function so a search can run in SQL:
//   WHERE unaccent(name) LIKE ?      with the value '%' + normalize(search) + '%'
// deterministic: same input -> same output, so SQLite may use it freely.
db.function("unaccent", { deterministic: true }, (text) => normalize(text));

if (inMemory) {
  const { migrate, seed } = require("./migrate");
  migrate(db, { quiet: true });
  seed(db);
}

module.exports = db;

// =====================================================================================
// connection.js  ->  opens the SQLite database ONCE for the whole server.
// =====================================================================================
// Node keeps every module in a cache: the first require("./connection") runs this file
// and opens the database; every later require gets the same object back. So the whole
// app shares one connection, opened once (better-sqlite3 is synchronous: no await).
//
// Where is the file? In DATABASE_FILE, from .env (see .env.example). A relative path
// is relative to the project folder, wherever you start node from.
// ":memory:" is a database that lives only in RAM: the tests use it (tests/setupEnv.js),
// so every test file starts from a fresh copy of the migrations and the seed.
// =====================================================================================
const path = require("path");
const Database = require("better-sqlite3");
const { normalize } = require("../utils");

const ROOT = path.join(__dirname, "..", "..");
const file = process.env.DATABASE_FILE || "./app.db";
const inMemory = file === ":memory:";

const db = new Database(inMemory ? file : path.resolve(ROOT, file));

// SQLite does NOT check foreign keys unless you ask, once per connection.
// Without this line, REFERENCES ... ON DELETE would be ignored.
db.pragma("foreign_keys = ON");

// Our own SQL function normalize(text): the same normalize of src/utils.js
// ("Chamberí" -> "chamberi", "McDonald's" -> "mcdonalds"). The models use it in
// WHERE normalize(name) LIKE ?  so that search ignores case and accents, as in Practice 1.
db.function("normalize", { deterministic: true }, (text) => normalize(text));

// An in-memory database starts empty: build it straight away.
if (inMemory) {
  const { migrate, seed } = require("./migrate");
  migrate(db);
  seed(db);
} else if (require.main?.filename !== path.join(__dirname, "migrate.js")) {
  // The server needs the tables. If the file was never migrated, say so clearly
  // instead of failing later with "no such table". (migrate.js itself may open an empty file.)
  const migrated = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'schema_migrations'").get();
  if (!migrated) {
    throw new Error(`The database ${file} has no tables yet. Run: npm run db:reset`);
  }
}

module.exports = db;

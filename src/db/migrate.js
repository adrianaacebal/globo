// =====================================================================================
// migrate.js  ->  runs the migrations that the database has not run yet.
// =====================================================================================
//   npm run db:migrate   applies the pending files of migrations/ (keeps the data)
//   npm run db:reset     deletes the database file, applies every migration and the seed
//
// How does it know what is pending? The table schema_migrations keeps the name of every
// file already applied. Files run in order of their number (001_, 002_...), each one in
// a transaction: if a statement fails, that file is undone completely and nothing is marked.
// A migration that has been run is never edited: a change to the schema is a NEW file.
// =====================================================================================
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const MIGRATIONS_DIR = path.join(ROOT, "migrations");
const SEED_FILE = path.join(ROOT, "seed.sql");

// Applies the pending migrations to db. Returns the names of the files it ran.
function migrate(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name       TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
  )`);
  const done = new Set(db.prepare("SELECT name FROM schema_migrations").pluck().all());
  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((name) => /^\d{3}_.+\.sql$/.test(name))
    .sort();

  const applied = [];
  for (const name of files) {
    if (done.has(name)) continue;
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, name), "utf8");
    db.transaction(() => {
      db.exec(sql);
      db.prepare("INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)").run(name, new Date().toISOString());
    })();
    applied.push(name);
  }
  return applied;
}

// Inserts the demo rows of seed.sql (in one transaction: all or nothing).
function seed(db) {
  const sql = fs.readFileSync(SEED_FILE, "utf8");
  db.transaction(() => db.exec(sql))();
}

module.exports = { migrate, seed };

// ---- Run from the command line: node --env-file=.env src/db/migrate.js [--reset] ----
// require.main === module is true only when this file is the one node started,
// not when connection.js requires it.
if (require.main === module) {
  const reset = process.argv.includes("--reset");
  const file = process.env.DATABASE_FILE || "./app.db";

  if (reset && file !== ":memory:") {
    // Delete the database and the files SQLite keeps next to it, if they exist.
    const dbPath = path.resolve(ROOT, file);
    const existed = fs.existsSync(dbPath);
    for (const suffix of ["", "-journal", "-wal", "-shm"]) {
      try {
        fs.rmSync(dbPath + suffix, { force: true });
      } catch (err) {
        // On Windows a file that another program has open cannot be deleted.
        if (err.code === "EPERM" || err.code === "EBUSY") {
          console.error(`Cannot delete ${file}: it is open. Stop the server (npm start / npm run dev) and try again.`);
          process.exit(1);
        }
        throw err;
      }
    }
    if (existed) console.log(`Deleted ${path.relative(ROOT, dbPath)}`);
  }

  // Opening the connection creates the file if it does not exist.
  const db = require("./connection");
  const applied = migrate(db);
  console.log(applied.length ? `Applied: ${applied.join(", ")}` : "No pending migrations");
  if (reset) {
    seed(db);
    console.log("Inserted the demo rows of seed.sql");
  }
  db.close();
}

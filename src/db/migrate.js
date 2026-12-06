// =====================================================================================
// db/migrate.js -> RUNS THE PENDING MIGRATIONS (and, with --reset, rebuilds the database).
// =====================================================================================
//   npm run db:migrate  -> applies every migrations/NNN_*.sql that has not run yet
//   npm run db:reset    -> deletes the database file, applies all migrations and seed.sql
//
// Which migrations already ran is written in the table schema_migrations, so running
// db:migrate twice does nothing the second time. Each migration runs inside a
// transaction: if one line fails, none of that file is applied.
// =====================================================================================
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const MIGRATIONS_DIR = path.join(ROOT, "migrations");
const SEED_FILE = path.join(ROOT, "seed.sql");

// migrate(db): applies the pending migrations in name order (001, 002, ...). Returns their names.
function migrate(db, { quiet = false } = {}) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    name       TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`);
  const done = new Set(db.prepare("SELECT name FROM schema_migrations").pluck().all());
  const pending = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((f) => /^\d{3}_.+\.sql$/.test(f) && !done.has(f))
    .sort();

  const markDone = db.prepare("INSERT INTO schema_migrations (name) VALUES (?)");
  for (const name of pending) {
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, name), "utf8");
    db.transaction(() => {
      db.exec(sql);
      markDone.run(name);
    })();
    if (!quiet) console.log(`  applied ${name}`);
  }
  if (!quiet && pending.length === 0) console.log("  no pending migrations");
  return pending;
}

// seed(db): inserts the demo rows of seed.sql (in one transaction).
function seed(db) {
  const sql = fs.readFileSync(SEED_FILE, "utf8");
  db.transaction(() => db.exec(sql))();
}

module.exports = { migrate, seed };

// --- Run from the command line: node src/db/migrate.js [--reset] ---
// require.main === module is true only when this file is the one started by node.
if (require.main === module) {
  const reset = process.argv.includes("--reset");
  const file = process.env.DATABASE_FILE;
  if (!file) {
    console.error("DATABASE_FILE is not set. Copy .env.example to .env first.");
    process.exit(1);
  }
  if (reset && file !== ":memory:") {
    // Delete the file (and its journal) so the database is rebuilt from zero.
    for (const f of [file, `${file}-journal`, `${file}-wal`, `${file}-shm`]) {
      fs.rmSync(path.resolve(f), { force: true });
    }
    console.log(`Deleted ${file}`);
  }
  const db = require("./connection");
  console.log("Running migrations:");
  migrate(db);
  if (reset) {
    seed(db);
    console.log("Seeded the demo data (seed.sql).");
  }
  db.close();
}

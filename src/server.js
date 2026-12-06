// =====================================================================================
// server.js  ->  PUNTO DE ENTRADA del servidor:  npm start  (node --env-file=.env src/server.js)
// =====================================================================================
// --env-file=.env hace que Node lea .env y ponga sus valores en process.env
// (DATABASE_FILE, JWT_SECRET, PORT). .env nunca se sube a git: ver .env.example.
//
// Recorrido de una peticion: server.js -> app.js -> middleware -> routes/ -> controllers/
//   -> validators/ (comprueban los datos) -> models/ (SQL) -> db/connection.js (SQLite).
// =====================================================================================
if (!process.env.JWT_SECRET || !process.env.DATABASE_FILE) {
  console.error("Missing DATABASE_FILE or JWT_SECRET. Copy .env.example to .env (see README).");
  process.exit(1);
}

const db = require("./db/connection");
const { migrate } = require("./db/migrate");
const app = require("./app");

// Aplica las migraciones pendientes (si las hay) antes de aceptar peticiones.
migrate(db, { quiet: true });
const hasData = db.prepare("SELECT COUNT(*) FROM restaurants").pluck().get() > 0;
if (!hasData) console.warn("The database is empty: run  npm run db:reset  to load the demo data.");

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}  (database: ${process.env.DATABASE_FILE})`);
});

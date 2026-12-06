// =====================================================================================
// server.js  ->  PUNTO DE ENTRADA del servidor:  npm start  (node --env-file=.env src/server.js)
// =====================================================================================
// --env-file=.env hace que Node lea .env y ponga sus valores en process.env
// (DATABASE_FILE, JWT_SECRET, PORT). .env nunca se sube a git: ver .env.example.
//
<<<<<<< HEAD
// Recorrido de una peticion: server.js -> app.js -> middleware -> routes/ -> controllers/
//   -> validators/ (comprueban los datos) -> models/ (SQL) -> db/connection.js (SQLite).
=======
// Recorrido de una peticion en este proyecto:
//   server.js (arranca)  ->  app.js (configura Express)  ->  middleware (json, logger...)
//   ->  routes/ (que URL va a que funcion)  ->  controllers/ (la logica de cada peticion)
//   ->  validators/ (comprueban que los datos que llegan son correctos)
//   ->  models/ (el SQL de cada tabla)  ->  base de datos SQLite  ->  respuesta JSON al cliente.
//
// Por que separar server.js y app.js: los tests (carpeta tests/, con supertest) importan
// app.js directamente y hacen peticiones sin abrir un puerto de verdad.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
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

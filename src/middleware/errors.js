// =====================================================================================
// middleware/errors.js -> the END of the chain: 404 for unknown routes and the error handler.
// =====================================================================================

// No route answered -> 404 in JSON (for /api/...). Other GETs are handled by the React app
// (see app.js) when it has been built.
function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

// SQLite refuses a change that breaks a constraint of the schema. The validators catch almost
// everything before, so these are the cases only the database can see:
//   UNIQUE                -> 409 (something with that value already exists)
//   FOREIGNKEY / TRIGGER  -> 409 (e.g. deleting a restaurant that still has orders: RESTRICT)
//   CHECK / NOTNULL       -> 400 (the data breaks a rule of the table)
function sqliteError(err) {
  if (typeof err.code !== "string" || !err.code.startsWith("SQLITE_CONSTRAINT")) return null;
  if (err.code === "SQLITE_CONSTRAINT_UNIQUE" || err.code === "SQLITE_CONSTRAINT_PRIMARYKEY") {
    return { status: 409, error: "A record with that value already exists" };
  }
  if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY" || err.code === "SQLITE_CONSTRAINT_TRIGGER") {
    return { status: 409, error: "This record is still used by other records (for example, a restaurant with orders), so it cannot be changed or deleted" };
  }
  return { status: 400, error: "The data breaks a rule of the database" };
}

// Express knows this is the error handler because it has 4 parameters (err, req, res, next).
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  const db = sqliteError(err);
  if (db) return res.status(db.status).json({ error: db.error });
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}

module.exports = { notFound, errorHandler };

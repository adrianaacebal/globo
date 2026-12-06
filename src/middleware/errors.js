// =====================================================================================
// middleware/errors.js -> the END of the chain: 404 for unknown routes and the error handler.
// =====================================================================================
<<<<<<< HEAD

// No route answered -> 404 in JSON (for /api/...). Other GETs are handled by the React app
// (see app.js) when it has been built.
=======
// Contiene las dos ultimas piezas de la cadena de app.js:
//   - notFound: responde 404 cuando ninguna ruta ni archivo coincide con la URL.
//   - errorHandler: atrapa los errores y responde con un JSON en vez de colgarse.
//
// Codigos de estado HTTP (el numero que acompana a cada respuesta):
//   200 OK            -> todo bien (es el que se usa si no se indica otro).
//   201 Created       -> se ha creado algo nuevo (POST).
//   204 No Content    -> todo bien pero sin body (por ejemplo al borrar con DELETE).
//   400 Bad Request   -> el cliente mando datos incorrectos (JSON roto, campo invalido...).
//   401 Unauthorized  -> hace falta iniciar sesion (ver auth.js).
//   403 Forbidden     -> hay sesion, pero ese usuario no puede hacerlo (ver auth.js).
//   404 Not Found     -> no existe esa ruta o ese elemento.
//   409 Conflict      -> choca con algo que ya existe (por ejemplo, un cupon repetido).
//   500 Internal Server Error -> fallo inesperado en NUESTRO codigo.
// Los 4xx son culpa del cliente; los 5xx, del servidor.
// =====================================================================================
//
// Rutas que no existen -> 404 en JSON (se registra despues de todas las rutas).
// No tiene parametro next porque siempre responde: es el final del camino.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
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
<<<<<<< HEAD
=======
  // La base de datos rechazo el cambio por una de sus reglas (migrations/001_init.sql):
  //   - FOREIGNKEY: borrar un restaurante que tiene pedidos (ON DELETE RESTRICT)
  //   - UNIQUE: un valor que ya existe (p. ej. un email o un codigo de cupon repetido)
  // Los datos chocan con lo que ya hay guardado -> 409 Conflict.
  // (ON DELETE RESTRICT llega con otro codigo, SQLITE_CONSTRAINT_TRIGGER, pero con el mismo mensaje)
  if (err.code === "SQLITE_CONSTRAINT_FOREIGNKEY" || err.message === "FOREIGN KEY constraint failed") {
    return res.status(409).json({ error: "Other records depend on this one, so it cannot be changed or deleted" });
  }
  if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return res.status(409).json({ error: "A record with that value already exists" });
  }
  // Cualquier otro error es un fallo nuestro: lo mostramos en la terminal para poder
  // depurarlo, pero al cliente solo le decimos "error interno" (500) sin dar detalles.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
}

module.exports = { notFound, errorHandler };

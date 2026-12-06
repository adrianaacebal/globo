// Application-level middleware: prints exactly one "METHOD URL" line per
// request (e.g. "GET /tasks"), then calls next() so the request continues
// down the pipeline. Without next() every request would hang forever.
//
// En español: logger.js es un MIDDLEWARE. Esta en el segundo paso del flujo:
//   crud.js -> app.js -> middleware (express.json + [logger]) -> routes -> controller -> validator -> store
// Escribe en la consola una linea por cada peticion (por ejemplo "GET /api/dishes")
// y despues llama a next() para que la peticion siga hacia las rutas.
// Parametros: req (la peticion), res (la respuesta, aqui no la usamos) y next (pasar al siguiente).
function logger(req, res, next) {
  // Cuando se ejecutan los tests (NODE_ENV = "test") no escribimos nada, para no llenar la pantalla
  if (process.env.NODE_ENV !== "test") console.log(`${req.method} ${req.url}`);
  next(); // ¡imprescindible! sin esto la peticion se queda esperando para siempre
}

// Lo exportamos para que app.js lo registre con app.use(logger)
module.exports = logger;

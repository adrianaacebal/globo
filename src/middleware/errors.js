// =====================================================================================
// errors.js: los DOS ultimos pasos de la tuberia de app.js.
// Flujo: crud.js -> app.js -> middleware -> routes -> controller -> validator -> store
// Si ninguna ruta responde, la peticion cae en notFound (404).
// Si algo falla por el camino (un error lanzado o next(err)), Express salta a errorHandler.
// =====================================================================================

// Rutas que no existen -> 404 en JSON (se registra despues de todas las rutas)
// Parametros: req (la peticion) y res (la respuesta). No necesita next porque siempre responde.
function notFound(req, res) {
  // req.method = "GET", "POST"...  req.originalUrl = la URL completa que pidio el navegador
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
}

// Manejador de errores centralizado (se registra el ultimo)
// Express lo reconoce como manejador de errores porque tiene CUATRO parametros (err, req, res, next).
// Aunque no usemos "next", hay que dejarlo escrito para que Express lo trate como manejador de errores.
// Parametro err: el error que ocurrio (con datos como err.type, err.status o err.message)
function errorHandler(err, req, res, next) {
  // JSON mal escrito en el body -> es culpa del cliente
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body" });
  }
  // Otros errores del cliente que lanza Express (p. ej. 413 body demasiado grande)
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: err.message });
  }
  // Cualquier otro error es fallo NUESTRO (del servidor): lo mostramos en la consola para depurar...
  console.error(err);
  // ...y al cliente le mandamos un 500 generico, sin detalles internos
  res.status(500).json({ error: "Internal server error" });
}

// Los exportamos para registrarlos al final de app.js

module.exports = { notFound, errorHandler };

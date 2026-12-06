// Entry point: imports the app and starts listening.
// =====================================================================================
// server.js: PUNTO DE ARRANQUE del servidor (es el archivo que ejecutamos con "node src/server.js").
//
// Donde encaja en el flujo de una peticion:
//   crud.js (navegador) -> app.js -> middleware (express.json + logger) -> routes
//   -> controller -> validator -> controller usa store.* y responde con res.status(...)
//
// server.js NO forma parte de ese camino de cada peticion: solo se ejecuta UNA vez,
// al principio, para "encender" el servidor (app.listen). Toda la logica esta en app.js.
// Lo separamos asi para que los tests puedan usar la app sin abrir un puerto real.
// =====================================================================================

// require("./app") trae la app de Express que se construye en app.js (lo que exporta module.exports)
const app = require("./app");

// Puerto donde escucha el servidor. process.env.PORT es una variable de entorno:
// si alguien la define (por ejemplo un hosting) se usa esa; si no, usamos el 3000.
const PORT = process.env.PORT || 3000;

// app.listen abre el puerto y deja el servidor esperando peticiones.
// La funcion flecha (callback) se ejecuta una sola vez, cuando el servidor ya esta listo.
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

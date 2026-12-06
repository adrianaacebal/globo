// =====================================================================================
// app.js  ->  CONSTRUYE Y CONFIGURA la aplicacion de Express.
// =====================================================================================
// Las piezas se registran EN ORDEN y Express las prueba de arriba a abajo:
//   1) middleware generales (JSON del body, req.body siempre objeto, logger)
//   2) routers del API: /api/auth, /api/options, /api/menu, /api/checkout y un router por recurso
//   3) la app de React ya compilada (client/dist), solo si existe (npm run build)
//   4) 404 en JSON  y  5) manejador de errores (siempre el ultimo)
//
// Practice 2: la carpeta public/ y su express.static han desaparecido: la web es ahora la
// app de React de client/. En desarrollo la sirve Vite (http://localhost:5173) y reenvia
// /api a este servidor (proxy de client/vite.config.js), asi el navegador ve un solo origen.
//
// Este archivo NO llama a listen (eso esta en server.js): los tests usan la app sin puerto.
// =====================================================================================
const fs = require("fs");
const path = require("path");
const express = require("express");
const logger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errors");
const { checkoutRouter, menuRouter } = require("./routes/checkout");

const app = express();

// --- 1) Middleware generales ---
app.use(express.json());
app.use((req, res, next) => {
  if (req.body === undefined) req.body = {}; // Express 5 deja undefined si no hay body
  next();
});
app.use(logger);

// --- 2) API ---
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/auth", require("./routes/auth")); // sign-up, login, me
app.use("/api/options", require("./routes/options")); // listas para los <select>
app.use("/api/menu", menuRouter); // carta de una marca
app.use("/api/checkout", checkoutRouter); // flujo de pedido de la web + historial
app.use("/api/restaurants", require("./routes/restaurants"));
app.use("/api/dishes", require("./routes/dishes"));
app.use("/api/riders", require("./routes/riders"));
app.use("/api/coupons", require("./routes/coupons"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/reviews", require("./routes/reviews"));
app.use("/api/complaints", require("./routes/complaints"));
app.use("/api/messages", require("./routes/messages"));

// --- 3) App de React compilada (opcional) ---
// Tras "npm run build" existe client/dist: entonces este mismo servidor sirve la web en
// http://localhost:3000. Cualquier GET que no sea /api devuelve index.html y React Router
// decide que pagina pintar (por eso /login o /restaurants funcionan al recargar).
const DIST = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(path.join(DIST, "index.html"))) {
  app.use(express.static(DIST));
  app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(DIST, "index.html")));
}

// --- 4) y 5) Final de la cadena ---
app.use(notFound);
app.use(errorHandler);

module.exports = app;

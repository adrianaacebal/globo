// =====================================================================================
// app.js  ->  CONSTRUYE Y CONFIGURA la aplicacion de Express.
// =====================================================================================
// Las piezas se registran EN ORDEN y Express las prueba de arriba a abajo:
//   1) middleware generales (JSON del body, req.body siempre objeto, logger)
//   2) routers del API: /api/auth, /api/options, /api/menu, /api/checkout y un router por recurso
//   3) la app de React ya compilada (client/dist), solo si existe (npm run build)
//   4) 404 en JSON  y  5) manejador de errores (siempre el ultimo)
//
<<<<<<< HEAD
// Practice 2: la carpeta public/ y su express.static han desaparecido: la web es ahora la
// app de React de client/. En desarrollo la sirve Vite (http://localhost:5173) y reenvia
// /api a este servidor (proxy de client/vite.config.js), asi el navegador ve un solo origen.
=======
// Aqui se registran, EN ORDEN, todas las piezas por las que pasa una peticion:
//   1) middleware generales (leer el JSON del body, poner req.body, apuntar la peticion en el log)
//   2) routers del API (/api/restaurants, /api/dishes, ..., /api/auth, /api/checkout)
//   3) 404 para rutas que no existen  y  4) manejador de errores (siempre el ultimo).
// La web es la app de React de client/ (Parte C): Vite la sirve y le pasa a este servidor
// todo lo que empieza por /api. Este servidor ya no sirve paginas (public/ se borro).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
//
// Este archivo NO llama a listen (eso esta en server.js): los tests usan la app sin puerto.
// =====================================================================================
<<<<<<< HEAD
const fs = require("fs");
const path = require("path");
const express = require("express");
const logger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errors");
const { checkoutRouter, menuRouter } = require("./routes/checkout");
=======
//
// --- Imports ---
// require(...) trae codigo de otro modulo. Si el nombre no empieza por "./" o "../"
// (como "express") es una libreria de node_modules.
const express = require("express");
// Nuestros propios middleware (carpeta src/middleware). En la linea de errors usamos
// "desestructuracion": { notFound, errorHandler } saca esas dos funciones del objeto exportado.
const logger = require("./middleware/logger");
const { notFound, errorHandler } = require("./middleware/errors");
// Los routers: cada uno agrupa las rutas de un recurso (restaurantes, platos, repartidores,
// cupones, pedidos, resenas, reclamaciones, mensajes) y las conecta con su controlador.
const restaurantsRouter = require("./routes/restaurants");
const dishesRouter = require("./routes/dishes");
const ridersRouter = require("./routes/riders");
const couponsRouter = require("./routes/coupons");
const ordersRouter = require("./routes/orders");
const reviewsRouter = require("./routes/reviews");
const complaintsRouter = require("./routes/complaints");
const messagesRouter = require("./routes/messages");
// Parte B: registro, login y "quien soy" (/api/auth/signup, /login, /me).
const authRouter = require("./routes/auth");
// Parte C: las listas fijas para los <select> de la app de React.
const optionsRouter = require("./routes/options");
// El flujo del pedido de la web: comprobar, calcular el precio, confirmar e historial.
const checkoutRouter = require("./routes/checkout");
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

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
<<<<<<< HEAD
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
=======
// app.use("/prefijo", router): todas las URLs que empiezan por ese prefijo se mandan a ese router.
// Dentro del router las rutas se escriben sin el prefijo: por ejemplo, router.get("/:id") en
// routes/restaurants.js atiende GET /api/restaurants/7.
app.use("/api/restaurants", restaurantsRouter);
app.use("/api/dishes", dishesRouter);
app.use("/api/riders", ridersRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/complaints", complaintsRouter);
app.use("/api/messages", messagesRouter);
app.use("/api/auth", authRouter);
app.use("/api/options", optionsRouter);
// /api/checkout/order, /order/total y /orders (ver src/routes/checkout.js)
app.use("/api/checkout", checkoutRouter);

// --- 3) y 4) Final de la cadena ---
// Si la peticion llega hasta aqui es que nada ha respondido -> notFound responde 404 en JSON.
// errorHandler se registra el ULTIMO: Express lo llama cuando alguna pieza anterior lanza un
// error o llama a next(error). Lo reconoce porque tiene 4 parametros (err, req, res, next).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
app.use(notFound);
app.use(errorHandler);

module.exports = app;

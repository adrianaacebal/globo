// Construye la app de Express. No llama a listen: eso esta en server.js (asi los tests usan la app sin abrir un puerto).
// =====================================================================================
// app.js: el CORAZON del servidor. Aqui se monta la "tuberia" por la que pasa cada peticion.
//
// Flujo de una peticion (donde estamos):
//   crud.js (navegador, hace fetch) -> [app.js] -> middleware (express.json + logger)
//   -> routes (elige la funcion del controlador segun metodo HTTP + URL)
//   -> controller -> validator (devuelve {valid, value, errors})
//   -> controller usa store.* y responde con res.status(...).json(...)
//
// IMPORTANTE: Express ejecuta los app.use(...) EN EL ORDEN en que estan escritos.
// Por eso el orden de este archivo importa: primero middleware, luego rutas, al final errores.
// =====================================================================================

// express: la libreria que usamos para crear el servidor web y el API
const express = require("express");
// path: modulo de Node para construir rutas de carpetas que funcionen en Windows y en Linux
const path = require("path");
// Nuestro middleware que escribe en consola "METODO URL" de cada peticion
const logger = require("./middleware/logger");
// Los dos manejadores finales: 404 (ruta no encontrada) y 500 (error inesperado)
const { notFound, errorHandler } = require("./middleware/errors");
// Un router por cada recurso del API. Cada router decide que funcion del controlador llamar.
const restaurantsRouter = require("./routes/restaurants");
const dishesRouter = require("./routes/dishes");
const ridersRouter = require("./routes/riders");
const couponsRouter = require("./routes/coupons");
const ordersRouter = require("./routes/orders");
const reviewsRouter = require("./routes/reviews");
const complaintsRouter = require("./routes/complaints");
const messagesRouter = require("./routes/messages");
const checkoutRouter = require("./routes/checkout");

// Creamos la aplicacion. "app" es el objeto al que le vamos añadiendo middleware y rutas.
const app = express();

// Middleware: se ejecuta antes que las rutas (convierte el body JSON y escribe una linea por peticion)
// Un middleware es una funcion (req, res, next):
//   - req = la peticion que llega (metodo, URL, cabeceras, body...)
//   - res = la respuesta que vamos a mandar (res.status, res.json...)
//   - next() = "he terminado, pasa al siguiente de la lista". Si no se llama, la peticion se queda colgada.

// express.json() lee el body de la peticion cuando viene en formato JSON (texto)
// y lo convierte en un objeto de JavaScript que queda guardado en req.body.
// Ejemplo: el navegador manda '{"name":"Ana"}' -> en el controlador tenemos req.body.name === "Ana"
app.use(express.json());
// Middleware hecho por nosotros (funcion anonima) que asegura que req.body siempre existe
app.use((req, res, next) => {
  // Express 5 deja req.body en undefined si no llega body: asi los controladores siempre tienen un objeto
  if (req.body === undefined) req.body = {};
  next(); // seguimos hacia el siguiente middleware (el logger)
});
// Escribe en la consola una linea por peticion, por ejemplo "GET /api/dishes"
app.use(logger);

// API: cada recurso bajo /api/<recurso>, con su router, controlador y validator
// Ruta sencilla para comprobar que el servidor esta vivo: GET /api/health -> { status: "ok" }
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
// app.use("/api/xxx", router) significa: "todo lo que empiece por /api/xxx mandalo a este router".
// Dentro del router las rutas se escriben SIN ese prefijo: "/" es /api/xxx y "/:id" es /api/xxx/7
app.use("/api/restaurants", restaurantsRouter);
app.use("/api/dishes", dishesRouter);
app.use("/api/riders", ridersRouter);
app.use("/api/coupons", couponsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/complaints", complaintsRouter);
app.use("/api/messages", messagesRouter);

// Flujo de la web: /login, /menu, /order, /order/total y /orders (historial del usuario)
// Este router se monta en "/" (sin prefijo /api) porque son las rutas que usa la web para pedir comida
app.use("/", checkoutRouter);

// La web (public/) la sirve el mismo servidor: http://localhost:3000/restaurants.html
// Va DESPUES de las rutas del API, para que /api/... nunca se confunda con un archivo,
// y solo sirve public/: el codigo (src/) y los datos (data/) no se pueden descargar.
app.use(express.static(path.join(__dirname, "..", "public")));

// Cualquier otra ruta -> 404 en JSON, y despues el manejador de errores (registrado el ULTIMO)
// Si la peticion llega hasta aqui es porque NINGUNA ruta anterior ha respondido -> 404
app.use(notFound);
// Si en cualquier punto anterior salta un error (o alguien llama next(err)), Express salta directamente aqui
app.use(errorHandler);

// Exportamos la app para que la usen server.js (para arrancarla) y los tests (para probarla)
module.exports = app;

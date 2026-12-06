<<<<<<< HEAD
// routes/orders.js -> /api/orders: connects each URL to its controller function.
// Who may do what (Part B):
//   everything: admin only (customers see their own orders at GET /api/checkout/orders)
const express = require("express");
=======
// =====================================================================
// ROUTER DE /api/orders  (archivo: src/routes/orders.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/ordersController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/orders", ordersRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/orders.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/orders o /api/orders/:id.
//
// Para que sirve?  Gestiona todos los pedidos.
//   Lo usa la gestion de pedidos (los que se confirman en order.html tambien llegan aqui).
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/orders         -> Read   (listar)
//   GET    /api/orders/stats   -> Read   (estadisticas)
//   GET    /api/orders/:id     -> Read   (ver uno)
//   POST   /api/orders         -> Create (crear)
//   PUT    /api/orders/:id     -> Update (sustituir entero)
//   PATCH  /api/orders/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/orders/:id     -> Delete (borrar)
// =====================================================================
// Importamos Express, el framework (libreria) con el que hacemos el servidor web.
// require(...) es la forma de Node de "traer" codigo de otro archivo o paquete.
const express = require("express");
// validateId es un middleware nuestro (src/middleware/validateId.js).
// Un middleware es una funcion que se ejecuta ANTES del controlador y puede
// dejar pasar la peticion (next()) o cortarla respondiendo un error.
// Este comprueba que el :id de la URL sea un numero entero positivo.
const validateId = require("../middleware/validateId");
// Parte B: requireAuth -> 401 si no hay login · requireRole("admin") -> 403 si no es admin
const { requireAuth, requireRole } = require("../middleware/auth");
const admin = [requireAuth, requireRole("admin")];
// Importamos el controlador de este recurso y lo llamamos "c" para abreviar.
// "c" es un objeto con todas sus funciones: c.list..., c.get..., c.create..., etc.
// Cada funcion del controlador recibe (req, res): req = la peticion que llega
// (URL, query, body...), res = la respuesta que vamos a devolver (res.json(...)).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const c = require("../controllers/ordersController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listOrders);
router.get("/stats", adminOnly, c.orderStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getOrder);
router.post("/", adminOnly, c.createOrder);
router.put("/:id", adminOnly, c.replaceOrder);
router.patch("/:id", adminOnly, c.updateOrder);
router.delete("/:id", adminOnly, c.deleteOrder);

<<<<<<< HEAD
=======
// GET /api/orders -> listar los pedidos (CRUD: Read).
// Admite filtros por query string, p. ej. /api/orders?search=...
// Responde 200 con un array JSON. Funcion: listOrders del controlador.
router.get("/", c.listOrders);
// GET /api/orders/stats -> estadisticas de los pedidos: totales, medias, agrupados... (CRUD: Read).
// IMPORTANTE: esta ruta va ANTES de "/:id". Express revisa las rutas en orden
// y usa la primera que encaja. ":id" encaja con cualquier texto, asi que si
// "/:id" estuviera antes, "/stats" se trataria como id = "stats" y validateId
// responderia 400 ("id must be a positive integer"). Funcion: orderStats.
router.get("/stats", c.orderStats); // antes de /:id para que "stats" no se lea como id
// GET /api/orders/:id -> ver un pedido concreto por su id (CRUD: Read).
// ":id" es un parametro: en /api/orders/3 vale "3". 200 si existe, 404 si no.
// Funcion: getOrder.
router.get("/:id", c.getOrder);
// POST /api/orders -> crear un pedido nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "customer": "Alice", "restaurantId": 4, "type": "delivery", ... }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createOrder.
router.post("/", ...admin, c.createOrder);
// PUT /api/orders/:id -> sustituir el pedido ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceOrder.
router.put("/:id", ...admin, c.replaceOrder);
// PATCH /api/orders/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "status": "delivered" } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateOrder.
router.patch("/:id", ...admin, c.updateOrder);
// DELETE /api/orders/:id -> borrar un pedido (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteOrder.
router.delete("/:id", ...admin, c.deleteOrder);

// Exportamos el router para que app.js pueda importarlo con require(...)
// y montarlo con app.use("/api/orders", ...).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
module.exports = router;

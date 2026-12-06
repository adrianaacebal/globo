<<<<<<< HEAD
// routes/coupons.js -> /api/coupons: connects each URL to its controller function.
// Who may do what (Part B):
//   everything: admin only (listing the codes would give them away)
const express = require("express");
=======
// =====================================================================
// ROUTER DE /api/coupons  (archivo: src/routes/coupons.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/couponsController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/coupons", couponsRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/coupons.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/coupons o /api/coupons/:id.
//
// Para que sirve?  Gestiona todos los cupones de descuento.
//   Lo usa order.html, al escribir un codigo de descuento.
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/coupons         -> Read   (listar)
//   GET    /api/coupons/stats   -> Read   (estadisticas)
//   GET    /api/coupons/:id     -> Read   (ver uno)
//   POST   /api/coupons         -> Create (crear)
//   PUT    /api/coupons/:id     -> Update (sustituir entero)
//   PATCH  /api/coupons/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/coupons/:id     -> Delete (borrar)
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
const c = require("../controllers/couponsController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listCoupons);
router.get("/stats", adminOnly, c.couponStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getCoupon);
router.post("/", adminOnly, c.createCoupon);
router.put("/:id", adminOnly, c.replaceCoupon);
router.patch("/:id", adminOnly, c.updateCoupon);
router.delete("/:id", adminOnly, c.deleteCoupon);

<<<<<<< HEAD
=======
// GET /api/coupons -> listar los cupones (CRUD: Read).
// Admite filtros por query string, p. ej. /api/coupons?search=...
// Responde 200 con un array JSON. Funcion: listCoupons del controlador.
router.get("/", c.listCoupons);
// GET /api/coupons/stats -> estadisticas de los cupones: totales, medias, agrupados... (CRUD: Read).
// IMPORTANTE: esta ruta va ANTES de "/:id". Express revisa las rutas en orden
// y usa la primera que encaja. ":id" encaja con cualquier texto, asi que si
// "/:id" estuviera antes, "/stats" se trataria como id = "stats" y validateId
// responderia 400 ("id must be a positive integer"). Funcion: couponStats.
router.get("/stats", c.couponStats); // antes de /:id para que "stats" no se lea como id
// GET /api/coupons/:id -> ver un cupon concreto por su id (CRUD: Read).
// ":id" es un parametro: en /api/coupons/3 vale "3". 200 si existe, 404 si no.
// Funcion: getCoupon.
router.get("/:id", c.getCoupon);
// POST /api/coupons -> crear un cupon nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "code": "GLOBO20", "percent": 20, "active": true, "orderType": "all" }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createCoupon.
router.post("/", ...admin, c.createCoupon);
// PUT /api/coupons/:id -> sustituir el cupon ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceCoupon.
router.put("/:id", ...admin, c.replaceCoupon);
// PATCH /api/coupons/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "active": false } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateCoupon.
router.patch("/:id", ...admin, c.updateCoupon);
// DELETE /api/coupons/:id -> borrar un cupon (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteCoupon.
router.delete("/:id", ...admin, c.deleteCoupon);

// Exportamos el router para que app.js pueda importarlo con require(...)
// y montarlo con app.use("/api/coupons", ...).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
module.exports = router;

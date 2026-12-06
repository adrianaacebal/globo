<<<<<<< HEAD
// routes/restaurants.js -> /api/restaurants: connects each URL to its controller function.
// Who may do what (Part B):
//   read: anyone · create, edit, delete: admin only (401 without token, 403 for customers)
=======
// =====================================================================
// ROUTER DE /api/restaurants  (archivo: src/routes/restaurants.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/restaurantsController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/restaurants", restaurantsRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/restaurants.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/restaurants o /api/restaurants/:id.
//
// Para que sirve?  Gestiona todos los restaurantes (locales de cada marca: Burger King, McDonald's...).
//   Lo usa restaurants.html y el buscador del mapa.
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/restaurants         -> Read   (listar)
//   GET    /api/restaurants/stats   -> Read   (estadisticas)
//   GET    /api/restaurants/:id     -> Read   (ver uno)
//   POST   /api/restaurants         -> Create (crear)
//   PUT    /api/restaurants/:id     -> Update (sustituir entero)
//   PATCH  /api/restaurants/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/restaurants/:id     -> Delete (borrar)
// =====================================================================
// Importamos Express, el framework (libreria) con el que hacemos el servidor web.
// require(...) es la forma de Node de "traer" codigo de otro archivo o paquete.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const express = require("express");
const c = require("../controllers/restaurantsController");
const validateId = require("../middleware/validateId");
<<<<<<< HEAD
const { adminOnly } = require("../middleware/auth");
=======
// Parte B: requireAuth -> 401 si no hay login · requireRole("admin") -> 403 si no es admin
const { requireAuth, requireRole } = require("../middleware/auth");
const admin = [requireAuth, requireRole("admin")];
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", c.listRestaurants);
router.get("/stats", c.restaurantStats); // before /:id so "stats" is not read as an id
router.get("/:id", c.getRestaurant);
<<<<<<< HEAD
router.post("/", adminOnly, c.createRestaurant);
router.put("/:id", adminOnly, c.replaceRestaurant);
router.patch("/:id", adminOnly, c.updateRestaurant);
router.delete("/:id", adminOnly, c.deleteRestaurant);
=======
// POST /api/restaurants -> crear un restaurante nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "name": "...", "brand": "mcdonalds", "area": "Centro", ... }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createRestaurant.
router.post("/", ...admin, c.createRestaurant);
// PUT /api/restaurants/:id -> sustituir el restaurante ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceRestaurant.
router.put("/:id", ...admin, c.replaceRestaurant);
// PATCH /api/restaurants/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "delivery": false } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateRestaurant.
router.patch("/:id", ...admin, c.updateRestaurant);
// DELETE /api/restaurants/:id -> borrar un restaurante (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteRestaurant.
router.delete("/:id", ...admin, c.deleteRestaurant);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

module.exports = router;

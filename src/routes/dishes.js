<<<<<<< HEAD
// routes/dishes.js -> /api/dishes: connects each URL to its controller function.
// Who may do what (Part B):
//   read: anyone · create, edit, delete: admin only (401 without token, 403 for customers)
const express = require("express");
=======
// =====================================================================
// ROUTER DE /api/dishes  (archivo: src/routes/dishes.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/dishesController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/dishes", dishesRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/dishes.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/dishes o /api/dishes/:id.
//
// Para que sirve?  Gestiona todos los platos de la carta de cada marca.
//   Lo usa la carta de cada restaurante.
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/dishes         -> Read   (listar)
//   GET    /api/dishes/stats   -> Read   (estadisticas)
//   GET    /api/dishes/:id     -> Read   (ver uno)
//   POST   /api/dishes         -> Create (crear)
//   PUT    /api/dishes/:id     -> Update (sustituir entero)
//   PATCH  /api/dishes/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/dishes/:id     -> Delete (borrar)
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
const c = require("../controllers/dishesController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", c.listDishes);
router.get("/stats", c.dishStats); // before /:id so "stats" is not read as an id
router.get("/:id", c.getDish);
<<<<<<< HEAD
router.post("/", adminOnly, c.createDish);
router.put("/:id", adminOnly, c.replaceDish);
router.patch("/:id", adminOnly, c.updateDish);
router.delete("/:id", adminOnly, c.deleteDish);
=======
// POST /api/dishes -> crear un plato nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "name": "Whopper", "brand": "burgerking", "category": "main", "price": 6.5 }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createDish.
router.post("/", ...admin, c.createDish);
// PUT /api/dishes/:id -> sustituir el plato ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceDish.
router.put("/:id", ...admin, c.replaceDish);
// PATCH /api/dishes/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "price": 7 } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateDish.
router.patch("/:id", ...admin, c.updateDish);
// DELETE /api/dishes/:id -> borrar un plato (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteDish.
router.delete("/:id", ...admin, c.deleteDish);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

module.exports = router;

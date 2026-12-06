<<<<<<< HEAD
// routes/reviews.js -> /api/reviews: connects each URL to its controller function.
// Who may do what (Part B):
//   read: anyone · create: any logged-in user (owner = that user)
//   edit, delete: logged in; the controller answers 403 unless you are the owner or an admin
const express = require("express");
=======
// =====================================================================
// ROUTER DE /api/reviews  (archivo: src/routes/reviews.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/reviewsController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/reviews", reviewsRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/reviews.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/reviews o /api/reviews/:id.
//
// Para que sirve?  Gestiona todas las opiniones de los clientes.
//   Lo usa las opiniones sobre cada restaurante.
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/reviews         -> Read   (listar)
//   GET    /api/reviews/stats   -> Read   (estadisticas)
//   GET    /api/reviews/:id     -> Read   (ver uno)
//   POST   /api/reviews         -> Create (crear)
//   PUT    /api/reviews/:id     -> Update (sustituir entero)
//   PATCH  /api/reviews/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/reviews/:id     -> Delete (borrar)
// =====================================================================
// Importamos Express, el framework (libreria) con el que hacemos el servidor web.
// require(...) es la forma de Node de "traer" codigo de otro archivo o paquete.
const express = require("express");
// validateId es un middleware nuestro (src/middleware/validateId.js).
// Un middleware es una funcion que se ejecuta ANTES del controlador y puede
// dejar pasar la peticion (next()) o cortarla respondiendo un error.
// Este comprueba que el :id de la URL sea un numero entero positivo.
const validateId = require("../middleware/validateId");
// Parte B: requireAuth -> 401 si no hay login. Que solo el dueno (o un admin) edite o borre
// una opinion lo comprueba el controlador (403), porque necesita leer la opinion.
const { requireAuth } = require("../middleware/auth");
// Importamos el controlador de este recurso y lo llamamos "c" para abreviar.
// "c" es un objeto con todas sus funciones: c.list..., c.get..., c.create..., etc.
// Cada funcion del controlador recibe (req, res): req = la peticion que llega
// (URL, query, body...), res = la respuesta que vamos a devolver (res.json(...)).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const c = require("../controllers/reviewsController");
const validateId = require("../middleware/validateId");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", c.listReviews);
router.get("/stats", c.reviewStats); // before /:id so "stats" is not read as an id
router.get("/:id", c.getReview);
<<<<<<< HEAD
router.post("/", requireAuth, c.createReview);
router.put("/:id", requireAuth, c.replaceReview);
router.patch("/:id", requireAuth, c.updateReview);
=======
// POST /api/reviews -> crear una opinion nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "restaurantId": 4, "author": "Alice", "rating": 5, ... }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createReview.
router.post("/", requireAuth, c.createReview);
// PUT /api/reviews/:id -> sustituir la opinion ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceReview.
router.put("/:id", requireAuth, c.replaceReview);
// PATCH /api/reviews/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "verified": true } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateReview.
router.patch("/:id", requireAuth, c.updateReview);
// DELETE /api/reviews/:id -> borrar una opinion (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteReview.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
router.delete("/:id", requireAuth, c.deleteReview);

module.exports = router;

<<<<<<< HEAD
// routes/riders.js -> /api/riders: connects each URL to its controller function.
// Who may do what (Part B):
//   everything: admin only (riders are internal data of GLOBO)
const express = require("express");
=======
// =====================================================================
// ROUTER DE /api/riders  (archivo: src/routes/riders.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/ridersController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/riders", ridersRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/riders.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/riders o /api/riders/:id.
//
// Para que sirve?  Gestiona todos los repartidores (riders).
//   Lo usa la gestion de repartidores.
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/riders         -> Read   (listar)
//   GET    /api/riders/stats   -> Read   (estadisticas)
//   GET    /api/riders/:id     -> Read   (ver uno)
//   POST   /api/riders         -> Create (crear)
//   PUT    /api/riders/:id     -> Update (sustituir entero)
//   PATCH  /api/riders/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/riders/:id     -> Delete (borrar)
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
const c = require("../controllers/ridersController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listRiders);
router.get("/stats", adminOnly, c.riderStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getRider);
router.post("/", adminOnly, c.createRider);
router.put("/:id", adminOnly, c.replaceRider);
router.patch("/:id", adminOnly, c.updateRider);
router.delete("/:id", adminOnly, c.deleteRider);

<<<<<<< HEAD
=======
// GET /api/riders -> listar los repartidores (CRUD: Read).
// Admite filtros por query string, p. ej. /api/riders?search=...
// Responde 200 con un array JSON. Funcion: listRiders del controlador.
router.get("/", c.listRiders);
// GET /api/riders/stats -> estadisticas de los repartidores: totales, medias, agrupados... (CRUD: Read).
// IMPORTANTE: esta ruta va ANTES de "/:id". Express revisa las rutas en orden
// y usa la primera que encaja. ":id" encaja con cualquier texto, asi que si
// "/:id" estuviera antes, "/stats" se trataria como id = "stats" y validateId
// responderia 400 ("id must be a positive integer"). Funcion: riderStats.
router.get("/stats", c.riderStats); // antes de /:id para que "stats" no se lea como id
// GET /api/riders/:id -> ver un repartidor concreto por su id (CRUD: Read).
// ":id" es un parametro: en /api/riders/3 vale "3". 200 si existe, 404 si no.
// Funcion: getRider.
router.get("/:id", c.getRider);
// POST /api/riders -> crear un repartidor nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "name": "Lucia", "vehicle": "bike", "area": "Centro", ... }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createRider.
router.post("/", ...admin, c.createRider);
// PUT /api/riders/:id -> sustituir el repartidor ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceRider.
router.put("/:id", ...admin, c.replaceRider);
// PATCH /api/riders/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "available": false } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateRider.
router.patch("/:id", ...admin, c.updateRider);
// DELETE /api/riders/:id -> borrar un repartidor (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteRider.
router.delete("/:id", ...admin, c.deleteRider);

// Exportamos el router para que app.js pueda importarlo con require(...)
// y montarlo con app.use("/api/riders", ...).
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
module.exports = router;

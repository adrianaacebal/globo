<<<<<<< HEAD
// routes/complaints.js -> /api/complaints: connects each URL to its controller function.
// Who may do what (Part B):
//   create: anyone (the "Report a problem" form) · read, edit, delete: admin only
const express = require("express");
=======
// =====================================================================
// ROUTER DE /api/complaints  (archivo: src/routes/complaints.js)
// =====================================================================
// Que es este archivo?
//   Es un "router" de Express: una lista de rutas (metodo HTTP + URL) y, para cada
//   una, la funcion del controlador que la atiende. Es un router "fino": aqui NO hay
//   logica (ni validar datos ni calcular nada); solo dice "esta URL -> esta funcion".
//   La logica esta en src/controllers/complaintsController.js y los datos en src/models/ (SQLite).
//
// Donde se "monta"?
//   En src/app.js:  app.use("/api/complaints", complaintsRouter);
//   Eso significa que todas las rutas de este archivo empiezan por /api/complaints.
//   Por eso aqui escribimos "/" o "/:id" y la URL completa es /api/complaints o /api/complaints/:id.
//
// Para que sirve?  Gestiona todas las reclamaciones.
//   Lo usa complaint.html (crear) y complaints.html (gestionar).
//
// Flujo de una peticion:
//   navegador -> app.js (middlewares: express.json, logger) -> ESTE router
//   -> validateId (si la URL lleva :id) -> controlador -> modelo (SQL) -> respuesta JSON
//
// Resumen CRUD (Create, Read, Update, Delete = Crear, Leer, Actualizar, Borrar):
//   GET    /api/complaints         -> Read   (listar)
//   GET    /api/complaints/stats   -> Read   (estadisticas)
//   GET    /api/complaints/:id     -> Read   (ver uno)
//   POST   /api/complaints         -> Create (crear)
//   PUT    /api/complaints/:id     -> Update (sustituir entero)
//   PATCH  /api/complaints/:id     -> Update (cambiar solo algunos campos)
//   DELETE /api/complaints/:id     -> Delete (borrar)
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
const c = require("../controllers/complaintsController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

<<<<<<< HEAD
router.get("/", adminOnly, c.listComplaints);
router.get("/stats", adminOnly, c.complaintStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getComplaint);
router.post("/", c.createComplaint);
router.put("/:id", adminOnly, c.replaceComplaint);
router.patch("/:id", adminOnly, c.updateComplaint);
router.delete("/:id", adminOnly, c.deleteComplaint);
=======
// router.param("id", validateId): cada vez que una ruta de ESTE router tenga
// el parametro :id en la URL, Express ejecuta antes validateId con su valor.
//   - /api/complaints/abc -> responde 400 (Bad Request) y el controlador ni se ejecuta.
//   - /api/complaints/7   -> guarda req.id = 7 (ya como numero) y sigue (next()).
// Ventaja: se escribe una sola vez y vale para GET, PUT, PATCH y DELETE con :id,
// asi los controladores no tienen que repetir esa comprobacion.
router.param("id", validateId);

// GET /api/complaints -> listar las reclamaciones (CRUD: Read).
// Admite filtros por query string, p. ej. /api/complaints?search=...
// Responde 200 con un array JSON. Funcion: listComplaints del controlador.
router.get("/", c.listComplaints);
// GET /api/complaints/stats -> estadisticas de las reclamaciones: totales, medias, agrupados... (CRUD: Read).
// IMPORTANTE: esta ruta va ANTES de "/:id". Express revisa las rutas en orden
// y usa la primera que encaja. ":id" encaja con cualquier texto, asi que si
// "/:id" estuviera antes, "/stats" se trataria como id = "stats" y validateId
// responderia 400 ("id must be a positive integer"). Funcion: complaintStats.
router.get("/stats", c.complaintStats); // antes de /:id para que "stats" no se lea como id
// GET /api/complaints/:id -> ver una reclamacion concreto por su id (CRUD: Read).
// ":id" es un parametro: en /api/complaints/3 vale "3". 200 si existe, 404 si no.
// Funcion: getComplaint.
router.get("/:id", c.getComplaint);
// POST /api/complaints -> crear una reclamacion nuevo (CRUD: Create).
// Los datos llegan en el body como JSON, p. ej. { "name": "Ana", "email": "...", "brand": "sushita", "type": "payment", ... }
// El controlador los valida (validator) y, si estan bien, la base de datos los guarda y
// les pone el id. Responde 201 (Created); si hay errores, 400. Funcion: createComplaint.
router.post("/", c.createComplaint); // publico: lo envia el formulario de la web sin login
// PUT /api/complaints/:id -> sustituir la reclamacion ENTERO (CRUD: Update).
// Hay que mandar todos los campos obligatorios: lo que no se mande se pierde.
// 200 si va bien, 400 si los datos no son validos, 404 si no existe. Funcion: replaceComplaint.
router.put("/:id", ...admin, c.replaceComplaint);
// PATCH /api/complaints/:id -> modificar solo ALGUNOS campos (CRUD: Update).
// Ej.: { "status": "resolved" } cambia ese campo y deja el resto igual.
// Diferencia con PUT: PUT reemplaza todo, PATCH solo lo que envias. Funcion: updateComplaint.
router.patch("/:id", ...admin, c.updateComplaint);
// DELETE /api/complaints/:id -> borrar una reclamacion (CRUD: Delete).
// Responde 204 (No Content: ha ido bien pero no hay nada que devolver) o 404.
// Funcion: deleteComplaint.
router.delete("/:id", ...admin, c.deleteComplaint);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

module.exports = router;

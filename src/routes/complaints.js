// Router fino: solo une rutas con funciones del controlador.
// =====================================================================================
// routes/complaints.js: rutas de /api/complaints (reclamaciones).
// Flujo: crud.js -> app.js -> middleware -> [routes] -> controller -> validator -> store
// El router mira el METODO HTTP (GET, POST, PUT, PATCH, DELETE) y la URL, y elige que
// funcion del controlador ejecutar. No valida ni guarda nada: eso lo hacen el controlador,
// el validator y el store. En app.js se monta con app.use("/api/complaints", router),
// por eso aqui "/" significa /api/complaints y "/:id" significa /api/complaints/7.
// =====================================================================================
const express = require("express");
// Middleware que comprueba que :id es un numero entero positivo
const validateId = require("../middleware/validateId");
// "c" es el controlador: un objeto con todas las funciones (listComplaints, getComplaint...)
const c = require("../controllers/complaintsController");

// Creamos un router: es como una "mini app" solo con las rutas de este recurso
const router = express.Router();

// router.param: cada vez que una ruta tenga :id, ANTES del controlador se ejecuta validateId
// (/api/complaints/abc -> 400 sin llegar al controlador)
router.param("id", validateId);

// GET /api/complaints -> lista todas las reclamaciones (puede llevar filtros en la URL: ?status=open)
router.get("/", c.listComplaints);
// GET /api/complaints/stats -> estadisticas (cuantas hay de cada tipo/estado)
// Express prueba las rutas en orden: si /:id fuera antes, "stats" se tomaria como un id y daria 400
router.get("/stats", c.complaintStats); // antes de /:id para que "stats" no se lea como id
// GET /api/complaints/7 -> una reclamacion concreta
router.get("/:id", c.getComplaint);
// POST /api/complaints -> crear una reclamacion nueva (los datos vienen en req.body)
router.post("/", c.createComplaint);
// PUT /api/complaints/7 -> sustituir la reclamacion entera
router.put("/:id", c.replaceComplaint);
// PATCH /api/complaints/7 -> cambiar solo algunos campos (por ejemplo el status)
router.patch("/:id", c.updateComplaint);
// DELETE /api/complaints/7 -> borrar la reclamacion
router.delete("/:id", c.deleteComplaint);

// Exportamos el router para que app.js lo monte en /api/complaints
module.exports = router;

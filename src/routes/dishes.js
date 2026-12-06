// Router fino: solo une rutas con funciones del controlador.
// =====================================================================================
// routes/dishes.js: rutas de /api/dishes (platos de la carta).
// Flujo: crud.js -> app.js -> middleware -> [routes] -> controller -> validator -> store
// El router mira el METODO HTTP (GET, POST, PUT, PATCH, DELETE) y la URL, y elige que
// funcion del controlador ejecutar. No valida ni guarda nada: eso lo hacen el controlador,
// el validator y el store. En app.js se monta con app.use("/api/dishes", router),
// por eso aqui "/" significa /api/dishes y "/:id" significa /api/dishes/7.
// =====================================================================================
const express = require("express");
// Middleware que comprueba que :id es un numero entero positivo
const validateId = require("../middleware/validateId");
// "c" es el controlador: un objeto con todas las funciones (listDishes, getDish...)
const c = require("../controllers/dishesController");

// Creamos un router: es como una "mini app" solo con las rutas de este recurso
const router = express.Router();

// router.param: cada vez que una ruta tenga :id, ANTES del controlador se ejecuta validateId
// (/api/dishes/abc -> 400 sin llegar al controlador)
router.param("id", validateId);

// GET /api/dishes -> lista todos los platos (puede llevar filtros en la URL: ?brand=telepizza)
router.get("/", c.listDishes);
// GET /api/dishes/stats -> estadisticas de los platos
// Express prueba las rutas en orden: si /:id fuera antes, "stats" se tomaria como un id y daria 400
router.get("/stats", c.dishStats); // antes de /:id para que "stats" no se lea como id
// GET /api/dishes/7 -> un plato concreto
router.get("/:id", c.getDish);
// POST /api/dishes -> crear un plato nuevo (los datos vienen en req.body)
router.post("/", c.createDish);
// PUT /api/dishes/7 -> sustituir el plato entero
router.put("/:id", c.replaceDish);
// PATCH /api/dishes/7 -> cambiar solo algunos campos (por ejemplo el price)
router.patch("/:id", c.updateDish);
// DELETE /api/dishes/7 -> borrar el plato
router.delete("/:id", c.deleteDish);

// Exportamos el router para que app.js lo monte en /api/dishes
module.exports = router;

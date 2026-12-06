// Router fino de /api/coupons: solo une rutas con funciones del controlador.
// =====================================================================================
// routes/coupons.js: rutas de /api/coupons (cupones de descuento).
// Flujo: crud.js -> app.js -> middleware -> [routes] -> controller -> validator -> store
// El router mira el METODO HTTP (GET, POST, PUT, PATCH, DELETE) y la URL, y elige que
// funcion del controlador ejecutar. No valida ni guarda nada: eso lo hacen el controlador,
// el validator y el store. En app.js se monta con app.use("/api/coupons", router),
// por eso aqui "/" significa /api/coupons y "/:id" significa /api/coupons/7.
// =====================================================================================
const express = require("express");
// Middleware que comprueba que :id es un numero entero positivo
const validateId = require("../middleware/validateId");
// "c" es el controlador: un objeto con todas las funciones (listCoupons, getCoupon...)
const c = require("../controllers/couponsController");

// Creamos un router: es como una "mini app" solo con las rutas de este recurso
const router = express.Router();

// router.param: cada vez que una ruta tenga :id, ANTES del controlador se ejecuta validateId
router.param("id", validateId); // /api/coupons/abc -> 400 antes de llegar al controlador

// GET /api/coupons -> lista todos los cupones (puede llevar filtros en la URL)
router.get("/", c.listCoupons);
// GET /api/coupons/stats -> estadisticas de los cupones
// Express prueba las rutas en orden: si /:id fuera antes, "stats" se tomaria como un id y daria 400
router.get("/stats", c.couponStats); // antes de /:id para que "stats" no se lea como id
// GET /api/coupons/7 -> un cupon concreto
router.get("/:id", c.getCoupon);
// POST /api/coupons -> crear un cupon nuevo (los datos vienen en req.body)
router.post("/", c.createCoupon);
// PUT /api/coupons/7 -> sustituir el cupon entero
router.put("/:id", c.replaceCoupon);
// PATCH /api/coupons/7 -> cambiar solo algunos campos (por ejemplo active)
router.patch("/:id", c.updateCoupon);
// DELETE /api/coupons/7 -> borrar el cupon
router.delete("/:id", c.deleteCoupon);

// Exportamos el router para que app.js lo monte en /api/coupons
module.exports = router;

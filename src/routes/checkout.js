<<<<<<< HEAD
// routes/checkout.js -> the order flow of the web (it moved under /api so the Vite proxy forwards it).
const express = require("express");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const { getMenu } = require("../controllers/dishesController");
const c = require("../controllers/checkoutController");

const menuRouter = express.Router();
menuRouter.get("/", getMenu); // GET /api/menu?restaurant=McDonald's (public)
=======
// =====================================================================
// ROUTER DEL PEDIDO  ->  /api/checkout  (lo usa la pagina "Order online" de React)
// =====================================================================
// En la Practica 1 estas rutas estaban fuera de /api (/order, /orders...) porque las usaban
// las paginas de public/. En la Practica 2 la web es la app de React (client/) y Vite solo
// pasa a Express lo que empieza por /api, asi que viven en /api/checkout:
//
//   POST /api/checkout/order        -> comprobar restaurante + zona     (necesita login)
//   POST /api/checkout/order/total  -> calcular el precio, sin guardar
//   POST /api/checkout/orders       -> confirmar y guardar el pedido    (Create, necesita login)
//   GET  /api/checkout/orders       -> historial de pedidos del usuario (Read, necesita login)
//
// El login y el registro estan en /api/auth (src/routes/auth.js) y la carta de cada
// marca sale de GET /api/dishes?brand=... (src/routes/dishes.js).
// =====================================================================
const express = require("express");
// requireAuth (src/middleware/auth.js): sin un token JWT valido responde 401 y el
// controlador no se ejecuta; con token, deja el usuario en req.user.
const { requireAuth } = require("../middleware/auth");
const { createOrder, calculateTotal, saveOrder, listOrders } = require("../controllers/checkoutController");
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

const router = express.Router();
router.post("/validate", requireAuth, c.validateOrderStart); // restaurant + area exist?
router.post("/total", optionalAuth, c.calculateTotal); // price (the welcome code needs the user)
router.post("/", requireAuth, c.placeOrder); // place the order
router.get("/orders", requireAuth, c.listMyOrders); // my order history

<<<<<<< HEAD
module.exports = { checkoutRouter: router, menuRouter };
=======
router.post("/order", requireAuth, createOrder); // comprueba restaurante + zona
// No lleva requireAuth: el precio se puede calcular sin login (el login hace falta para
// confirmar). Si hay token, se usa para saber si el codigo de bienvenida es de ese usuario.
router.post("/order/total", calculateTotal);
router.post("/orders", requireAuth, saveOrder); // confirmar pedido (pide la contrasena)
router.get("/orders", requireAuth, listOrders); // historial de pedidos

module.exports = router;
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

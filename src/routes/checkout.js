// routes/checkout.js -> the order flow of the web (it moved under /api so the Vite proxy forwards it).
const express = require("express");
const { requireAuth, optionalAuth } = require("../middleware/auth");
const { getMenu } = require("../controllers/dishesController");
const c = require("../controllers/checkoutController");

const menuRouter = express.Router();
menuRouter.get("/", getMenu); // GET /api/menu?restaurant=McDonald's (public)

const router = express.Router();
router.post("/validate", requireAuth, c.validateOrderStart); // restaurant + area exist?
router.post("/total", optionalAuth, c.calculateTotal); // price (the welcome code needs the user)
router.post("/", requireAuth, c.placeOrder); // place the order
router.get("/orders", requireAuth, c.listMyOrders); // my order history

module.exports = { checkoutRouter: router, menuRouter };

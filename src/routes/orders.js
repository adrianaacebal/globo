// routes/orders.js -> /api/orders: connects each URL to its controller function.
// Who may do what (Part B):
//   everything: admin only (customers see their own orders at GET /api/checkout/orders)
const express = require("express");
const c = require("../controllers/ordersController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listOrders);
router.get("/stats", adminOnly, c.orderStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getOrder);
router.post("/", adminOnly, c.createOrder);
router.put("/:id", adminOnly, c.replaceOrder);
router.patch("/:id", adminOnly, c.updateOrder);
router.delete("/:id", adminOnly, c.deleteOrder);

module.exports = router;

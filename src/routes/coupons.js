// routes/coupons.js -> /api/coupons: connects each URL to its controller function.
// Who may do what (Part B):
//   everything: admin only (listing the codes would give them away)
const express = require("express");
const c = require("../controllers/couponsController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listCoupons);
router.get("/stats", adminOnly, c.couponStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getCoupon);
router.post("/", adminOnly, c.createCoupon);
router.put("/:id", adminOnly, c.replaceCoupon);
router.patch("/:id", adminOnly, c.updateCoupon);
router.delete("/:id", adminOnly, c.deleteCoupon);

module.exports = router;

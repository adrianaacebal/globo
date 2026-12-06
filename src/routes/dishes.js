// routes/dishes.js -> /api/dishes: connects each URL to its controller function.
// Who may do what (Part B):
//   read: anyone · create, edit, delete: admin only (401 without token, 403 for customers)
const express = require("express");
const c = require("../controllers/dishesController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", c.listDishes);
router.get("/stats", c.dishStats); // before /:id so "stats" is not read as an id
router.get("/:id", c.getDish);
router.post("/", adminOnly, c.createDish);
router.put("/:id", adminOnly, c.replaceDish);
router.patch("/:id", adminOnly, c.updateDish);
router.delete("/:id", adminOnly, c.deleteDish);

module.exports = router;

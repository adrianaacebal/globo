// routes/restaurants.js -> /api/restaurants: connects each URL to its controller function.
// Who may do what (Part B):
//   read: anyone · create, edit, delete: admin only (401 without token, 403 for customers)
const express = require("express");
const c = require("../controllers/restaurantsController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", c.listRestaurants);
router.get("/stats", c.restaurantStats); // before /:id so "stats" is not read as an id
router.get("/:id", c.getRestaurant);
router.post("/", adminOnly, c.createRestaurant);
router.put("/:id", adminOnly, c.replaceRestaurant);
router.patch("/:id", adminOnly, c.updateRestaurant);
router.delete("/:id", adminOnly, c.deleteRestaurant);

module.exports = router;

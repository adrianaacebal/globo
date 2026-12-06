// routes/reviews.js -> /api/reviews: connects each URL to its controller function.
// Who may do what (Part B):
//   read: anyone · create: any logged-in user (owner = that user)
//   edit, delete: logged in; the controller answers 403 unless you are the owner or an admin
const express = require("express");
const c = require("../controllers/reviewsController");
const validateId = require("../middleware/validateId");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", c.listReviews);
router.get("/stats", c.reviewStats); // before /:id so "stats" is not read as an id
router.get("/:id", c.getReview);
router.post("/", requireAuth, c.createReview);
router.put("/:id", requireAuth, c.replaceReview);
router.patch("/:id", requireAuth, c.updateReview);
router.delete("/:id", requireAuth, c.deleteReview);

module.exports = router;

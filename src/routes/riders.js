// routes/riders.js -> /api/riders: connects each URL to its controller function.
// Who may do what (Part B):
//   everything: admin only (riders are internal data of GLOBO)
const express = require("express");
const c = require("../controllers/ridersController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listRiders);
router.get("/stats", adminOnly, c.riderStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getRider);
router.post("/", adminOnly, c.createRider);
router.put("/:id", adminOnly, c.replaceRider);
router.patch("/:id", adminOnly, c.updateRider);
router.delete("/:id", adminOnly, c.deleteRider);

module.exports = router;

// routes/complaints.js -> /api/complaints: connects each URL to its controller function.
// Who may do what (Part B):
//   create: anyone (the "Report a problem" form) · read, edit, delete: admin only
const express = require("express");
const c = require("../controllers/complaintsController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listComplaints);
router.get("/stats", adminOnly, c.complaintStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getComplaint);
router.post("/", c.createComplaint);
router.put("/:id", adminOnly, c.replaceComplaint);
router.patch("/:id", adminOnly, c.updateComplaint);
router.delete("/:id", adminOnly, c.deleteComplaint);

module.exports = router;

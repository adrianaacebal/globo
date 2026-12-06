// routes/messages.js -> /api/messages: connects each URL to its controller function.
// Who may do what (Part B):
//   create: anyone (the contact form) · read, edit, delete: admin only
const express = require("express");
const c = require("../controllers/messagesController");
const validateId = require("../middleware/validateId");
const { adminOnly } = require("../middleware/auth");

const router = express.Router();
router.param("id", validateId); // 400 if :id is not a positive integer; else req.id is a number

router.get("/", adminOnly, c.listMessages);
router.get("/stats", adminOnly, c.messageStats); // before /:id so "stats" is not read as an id
router.get("/:id", adminOnly, c.getMessage);
router.post("/", c.createMessage);
router.put("/:id", adminOnly, c.replaceMessage);
router.patch("/:id", adminOnly, c.updateMessage);
router.delete("/:id", adminOnly, c.deleteMessage);

module.exports = router;

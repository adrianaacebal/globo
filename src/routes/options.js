// routes/options.js -> GET /api/options: the fixed lists used to fill every <select> (public).
const express = require("express");
const { getOptions } = require("../controllers/optionsController");

const router = express.Router();
router.get("/", getOptions);

module.exports = router;

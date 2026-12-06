<<<<<<< HEAD
// routes/options.js -> GET /api/options: the fixed lists used to fill every <select> (public).
const express = require("express");
const { getOptions } = require("../controllers/optionsController");

const router = express.Router();
router.get("/", getOptions);
=======
// =====================================================================
// ROUTER DE OPCIONES  ->  GET /api/options
// =====================================================================
// Las listas fijas que aceptan los validators (marcas, zonas, tipos de comida, categorias,
// vehiculos, estados...). La app de React rellena TODOS sus <select> con ellas, asi que
// la lista vive en un solo sitio (src/constants.js) y la web nunca ofrece un valor que la
// API vaya a rechazar.
// Respuesta: { brands: [{ value: "burgerking", label: "Burger King" }, ...], areas: [...], ... }
// =====================================================================
const express = require("express");
const C = require("../constants");

// "on-the-way" -> "On the way", "in progress" -> "In progress"
const label = (value) => {
  const text = String(value).replace(/-/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
const list = (values) => values.map((value) => ({ value, label: label(value) }));

const OPTIONS = {
  brands: C.BRAND_KEYS.map((value) => ({ value, label: C.BRANDS[value] })),
  areas: list(C.AREAS),
  types: list(C.TYPES),
  categories: list(C.CATEGORIES),
  orderTypes: list(C.ORDER_TYPES),
  vehicles: list(C.VEHICLES),
  orderStatuses: list(C.ORDER_STATUSES),
  couponOrderTypes: list(C.COUPON_ORDER_TYPES),
  complaintTypes: list(C.COMPLAINT_TYPES),
  complaintStatuses: list(C.COMPLAINT_STATUSES),
  messageSubjects: list(C.MESSAGE_SUBJECTS),
  messageStatuses: list(C.MESSAGE_STATUSES),
  // De 5 a 1 estrellas: { value: "5", label: "⭐⭐⭐⭐⭐ 5" }
  ratings: [...C.REVIEW_RATINGS].reverse().map((n) => ({ value: String(n), label: `${"⭐".repeat(n)} ${n}` })),
};

const router = express.Router();
router.get("/", (req, res) => res.json(OPTIONS));
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

module.exports = router;

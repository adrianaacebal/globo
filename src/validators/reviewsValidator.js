// Validator de reviews (opiniones): body de POST/PUT/PATCH y filtros de GET /api/reviews?...
// Que restaurantId exista de verdad lo comprueba el controlador (el validator no mira datos).
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) (tambien si el restaurante no existe) lo pone el controlador (reviewsController.js).

// ---------- Esquema del BODY (crear o cambiar una opinion: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const reviewSchema = {
  // restaurantId: numero entero desde 1 (1e9 = 1.000.000.000, solo para poner un limite)
  restaurantId: { type: "number", min: 1, max: 1e9, integer: true },
  // author: nombre de quien opina, texto de 2 a 40 caracteres
  author: { type: "text", min: 2, max: 40 },
  // rating: numero ENTERO (no vale 3.5)
  rating: { type: "number", min: 1, max: 5, integer: true },   // de 1 a 5 estrellas
  // comment: texto de 3 a 300 caracteres
  comment: { type: "text", min: 3, max: 300 },
  verified: { type: "boolean" },                               // true si GLOBO comprobo que pidio alli
};

// ---------- Esquema de la QUERY (filtros de GET /api/reviews?...) ----------
// Todos los filtros son opcionales y reutilizan las reglas del body.
// En la URL todo es texto: "?rating=5" se convierte en el numero 5 y "?verified=true" en true.
const reviewQuerySchema = {
  // search: texto para buscar (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  restaurantId: reviewSchema.restaurantId,
  rating: reviewSchema.rating,
  verified: reviewSchema.verified,
};

// validateReview(req.body)                    -> para POST y PUT (todo obligatorio)
// validateReview(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateReviewQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateReview = (body, options) => validateBody(reviewSchema, body, options);
const validateReviewQuery = (query) => validateQuery(reviewQuerySchema, query);

module.exports = { validateReview, validateReviewQuery };

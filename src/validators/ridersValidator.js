// Validator de riders (repartidores): body de POST/PUT/PATCH y filtros de GET /api/riders?...
const { AREAS, VEHICLES } = require("../constants");
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (ridersController.js).

// ---------- Esquema del BODY (crear o cambiar un repartidor: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const riderSchema = {
  // name: texto de 2 a 60 caracteres
  name: { type: "text", min: 2, max: 60 },
  // vehicle: uno de VEHICLES (bike, motorbike, car)
  vehicle: { type: "option", options: VEHICLES },
  // area: zona de Madrid donde reparte, una de AREAS
  area: { type: "option", options: AREAS },
  // available: true si ahora puede repartir, false si no
  available: { type: "boolean" },
  // rating: nota media entre 0 y 5 (puede tener decimales, p. ej. 4.7).
  // Ojo: en common.js "decimals" redondea siempre con round2 (2 decimales), no a 1.
  rating: { type: "number", min: 0, max: 5, decimals: 1 },
};

// ---------- Esquema de la QUERY (filtros de GET /api/riders?...) ----------
// Todos los filtros son opcionales y reutilizan las reglas del body.
// available llega como texto en la URL (?available=true) y validateQuery lo convierte en booleano.
const riderQuerySchema = {
  // search: texto para buscar por nombre (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  vehicle: riderSchema.vehicle,
  area: riderSchema.area,
  available: riderSchema.available,
};

// validateRider(req.body)                    -> para POST y PUT (todo obligatorio)
// validateRider(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateRiderQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateRider = (body, options) => validateBody(riderSchema, body, options);
const validateRiderQuery = (query) => validateQuery(riderQuerySchema, query);

module.exports = { validateRider, validateRiderQuery };

// Validator de complaints (reclamaciones): body de POST/PUT/PATCH y filtros de GET /api/complaints?...
const { BRAND_KEYS, COMPLAINT_TYPES, COMPLAINT_STATUSES } = require("../constants");
// Las listas de opciones validas (marcas, tipos, estados) estan en constants.js, asi no se repiten
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (complaintsController.js).

// ---------- Esquema del BODY (crear o cambiar una reclamacion: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const complaintSchema = {
  // name: texto de 2 a 60 caracteres (nombre de quien reclama)
  name: { type: "text", min: 2, max: 60 },
  // email: tiene que parecer un email (algo@algo.algo); se guarda en minusculas
  email: { type: "email" },
  // brand: una de las marcas de BRAND_KEYS (burgerking, mcdonalds, sushita...)
  brand: { type: "option", options: BRAND_KEYS },
  // type: tipo de problema, uno de COMPLAINT_TYPES (delivery, food, payment, other)
  type: { type: "option", options: COMPLAINT_TYPES },
  // date: fecha "AAAA-MM-DD" del incidente; notFuture -> no puede ser despues de hoy
  date: { type: "date", notFuture: true },
  // message: texto largo de 10 a 1000 caracteres explicando que paso
  message: { type: "text", min: 10, max: 1000 },
  // complaint.html no lo manda: toda reclamacion nueva empieza "open"
  // (default: si no llega, validateBody pone "open" en vez de dar error)
  status: { type: "option", options: COMPLAINT_STATUSES, default: "open" },
};

// ---------- Esquema de la QUERY (filtros de GET /api/complaints?...) ----------
// Todos los filtros son opcionales. Se reutilizan las reglas del body cuando son iguales.
// status se escribe otra vez SIN default: si no se filtra por estado, no queremos que filtre por "open".
const complaintQuerySchema = {
  // search: texto para buscar (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  brand: complaintSchema.brand,
  type: complaintSchema.type,
  status: { type: "option", options: COMPLAINT_STATUSES },
};

// validateComplaint(req.body)                    -> para POST y PUT (todo obligatorio)
// validateComplaint(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateComplaintQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateComplaint = (body, options) => validateBody(complaintSchema, body, options);
const validateComplaintQuery = (query) => validateQuery(complaintQuerySchema, query);

module.exports = { validateComplaint, validateComplaintQuery };

// Validator de messages (formulario de contacto): body de POST/PUT/PATCH y filtros de GET /api/messages?...
const { MESSAGE_SUBJECTS, MESSAGE_STATUSES } = require("../constants");
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (messagesController.js).

// ---------- Esquema del BODY (crear o cambiar un mensaje: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const messageSchema = {
  // name: texto de 2 a 60 caracteres (nombre de quien escribe)
  name: { type: "text", min: 2, max: 60 },
  // email: tiene que parecer un email (algo@algo.algo); se guarda en minusculas
  email: { type: "email" },
  // subject: tema del mensaje, uno de MESSAGE_SUBJECTS (order, restaurant, account, other)
  subject: { type: "option", options: MESSAGE_SUBJECTS },
  // message: texto de 10 a 1000 caracteres
  message: { type: "text", min: 10, max: 1000 },
  // contact.html no lo manda: todo mensaje nuevo empieza "new"
  // (default: si no llega, validateBody pone "new" en vez de dar error)
  status: { type: "option", options: MESSAGE_STATUSES, default: "new" },
};

// ---------- Esquema de la QUERY (filtros de GET /api/messages?...) ----------
// Todos los filtros son opcionales. status se escribe otra vez SIN default,
// para que no filtre por "new" cuando no se elige ningun estado.
const messageQuerySchema = {
  // search: texto para buscar (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  subject: messageSchema.subject,
  status: { type: "option", options: MESSAGE_STATUSES },
};

// validateMessage(req.body)                    -> para POST y PUT (todo obligatorio)
// validateMessage(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateMessageQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateMessage = (body, options) => validateBody(messageSchema, body, options);
const validateMessageQuery = (query) => validateQuery(messageQuerySchema, query);

module.exports = { validateMessage, validateMessageQuery };

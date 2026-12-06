// Validator de orders (pedidos): body de POST/PUT/PATCH y filtros de GET /api/orders?...
// Que restaurantId y riderId existan de verdad lo comprueba el controlador (el validator no mira datos).
const { ORDER_TYPES, ORDER_STATUSES } = require("../constants");
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (ordersController.js).

// ---------- Esquema del BODY (crear o cambiar un pedido: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios (menos riderId); en PATCH ({ partial: true })
// solo los que se manden.
const orderSchema = {
  // customer: nombre del cliente, texto de 2 a 60 caracteres
  customer: { type: "text", min: 2, max: 60 },
  // restaurantId: numero entero desde 1 (1e9 = 1.000.000.000, un maximo muy grande solo para poner limite)
  restaurantId: { type: "number", min: 1, max: 1e9, integer: true },
  // riderId: igual que restaurantId, pero optional -> si llega vacio se guarda null
  riderId: { type: "number", min: 1, max: 1e9, integer: true, optional: true }, // null si es para recoger
  // type: tipo de pedido, uno de ORDER_TYPES (delivery o pickup)
  type: { type: "option", options: ORDER_TYPES },
  // status: estado, uno de ORDER_STATUSES (pending, preparing, on-the-way, delivered, cancelled)
  status: { type: "option", options: ORDER_STATUSES },
  // total: precio total entre 0 y 1000 euros, redondeado a 2 decimales
  total: { type: "number", min: 0, max: 1000, decimals: 2 },
  // paid: true si ya esta pagado, false si no
  paid: { type: "boolean" },
};

// ---------- Esquema de la QUERY (filtros de GET /api/orders?...) ----------
// Todos los filtros son opcionales y reutilizan las reglas del body.
// paid llega como texto en la URL (?paid=true) y validateQuery lo convierte en booleano.
const orderQuerySchema = {
  // search: texto para buscar por cliente (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  type: orderSchema.type,
  status: orderSchema.status,
  paid: orderSchema.paid,
};

// validateOrder(req.body)                    -> para POST y PUT (todo obligatorio)
// validateOrder(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateOrderQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateOrder = (body, options) => validateBody(orderSchema, body, options);
const validateOrderQuery = (query) => validateQuery(orderQuerySchema, query);

module.exports = { validateOrder, validateOrderQuery };

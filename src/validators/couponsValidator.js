// Validator de coupons (cupones de descuento): body de POST/PUT/PATCH y filtros de GET /api/coupons?...
const { COUPON_ORDER_TYPES } = require("../constants");
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (couponsController.js).

// ---------- Esquema del BODY (crear o cambiar un cupon: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const couponSchema = {
  // code: texto de 3 a 20 caracteres; uppercase -> se guarda siempre en MAYUSCULAS
  code: { type: "text", min: 3, max: 20, uppercase: true },          // "globo20" se guarda como "GLOBO20"
  // percent: numero ENTERO del 1 al 90 (no dejamos regalar el 100%)
  percent: { type: "number", min: 1, max: 90, integer: true },       // % de descuento
  // active: true (se puede usar) o false (desactivado)
  active: { type: "boolean" },
  // orderType: para que pedidos vale el cupon, una opcion de COUPON_ORDER_TYPES
  orderType: { type: "option", options: COUPON_ORDER_TYPES },        // all | delivery | pickup
};

// ---------- Esquema de la QUERY (filtros de GET /api/coupons?...) ----------
// Todos los filtros son opcionales. active y orderType reutilizan la misma regla que el body.
// En la URL active llega como texto ("true"/"false") y validateQuery lo convierte en booleano.
const couponQuerySchema = {
  // search: texto para buscar por codigo (de 1 a 20 caracteres, como el propio codigo)
  search: { type: "text", min: 1, max: 20 },
  active: couponSchema.active,
  orderType: couponSchema.orderType,
};

// validateCoupon(req.body)                    -> para POST y PUT (todo obligatorio)
// validateCoupon(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateCouponQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateCoupon = (body, options) => validateBody(couponSchema, body, options);
const validateCouponQuery = (query) => validateQuery(couponQuerySchema, query);

module.exports = { validateCoupon, validateCouponQuery };

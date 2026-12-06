// Reglas de precio compartidas: codigo de bienvenida y gastos de envio
// =====================================================================================
// pricing.js: funciones de AYUDA para calcular precios. No es un paso del flujo
// (crud.js -> app.js -> middleware -> routes -> controller -> validator -> store),
// sino que lo llaman los controladores (por ejemplo el del pedido/checkout) cuando
// necesitan saber el % de envio o comprobar un codigo de descuento.
// Asi las reglas de precio estan en un unico sitio y no repetidas en varios controladores.
// =====================================================================================

// crypto: modulo de Node para generar valores aleatorios (lo usamos para inventar codigos)
const crypto = require("crypto");
// store: la capa de datos; aqui la usamos para mirar los usuarios que ya existen
const store = require("./data/store");

const DISCOUNT_PERCENT = 10; // % de descuento del codigo de bienvenida

// Gastos de envio segun lo que tarda la moto (sin contar la cocina):
//   hasta 15 min -> 5% del precio de la comida · mas de 15 min -> 7%
const SHORT_TRIP_MAX_MINUTES = 15;
const SHORT_TRIP_FEE_PERCENT = 5;
const LONG_TRIP_FEE_PERCENT = 7;

// Porcentaje de envio para un pedido (0 si es para recoger)
// Parametros:
//   - type: tipo de pedido, "delivery" (a domicilio) o "pickup" (recoger en el local)
//   - travelMinutes: minutos que tarda la moto en llegar (puede venir como texto, por eso Number())
// Devuelve: un numero (0, 5 o 7) que es el % de envio
function deliveryFeePercent(type, travelMinutes) {
  if (type !== "delivery") return 0; // si se recoge en el local no hay gastos de envio
  const mins = Number(travelMinutes); // convertimos a numero ("12" -> 12)
  // Number.isFinite comprueba que es un numero de verdad (no NaN si venia algo raro)
  if (Number.isFinite(mins) && mins <= SHORT_TRIP_MAX_MINUTES) return SHORT_TRIP_FEE_PERCENT;
  return LONG_TRIP_FEE_PERCENT; // viaje largo (o minutos desconocidos) -> el % mas alto
}

// "GLOBO-3F9A1C" (se repite si por casualidad ya existe)
// Crea un codigo de descuento nuevo y unico para un usuario (se usa al registrarse/hacer login).
// No recibe parametros. Devuelve: el codigo como texto.
function newDiscountCode() {
  let code;
  // do...while: primero genera un codigo y LUEGO comprueba; si ya lo tiene otro usuario, repite
  do {
    // 3 bytes aleatorios -> 6 caracteres hexadecimales (0-9 y A-F), en mayusculas
    code = "GLOBO-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  } while (store.users.find((u) => u.discountCode === code));
  return code;
}

// true si el codigo es el de este usuario y todavia no lo ha usado
// Parametros:
//   - code: el codigo que ha escrito el usuario (puede venir vacio, con espacios o en minusculas)
//   - user: el usuario conectado (o null si no hay nadie conectado)
// Devuelve: true o false
function isValidCode(code, user) {
  // String(code || "") evita errores si code es undefined; trim quita espacios; toUpperCase pasa a mayusculas
  const clean = String(code || "").trim().toUpperCase();
  // Boolean(...) convierte el resultado a true/false. Tienen que cumplirse TODAS las condiciones (&&)
  return Boolean(user && clean && user.discountCode === clean && !user.discountUsed);
}

// Exportamos lo que necesitan los controladores
module.exports = { DISCOUNT_PERCENT, deliveryFeePercent, newDiscountCode, isValidCode };

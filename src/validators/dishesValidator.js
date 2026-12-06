// Validator de dishes: body de POST/PUT/PATCH y filtros de GET /api/dishes?...
const { BRAND_KEYS, CATEGORIES } = require("../constants");
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (dishesController.js).

// ---------- Esquema del BODY (crear o cambiar un plato: POST, PUT y PATCH) ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const dishSchema = {
  // name: texto de 2 a 60 caracteres
  name: { type: "text", min: 2, max: 60 },
  // brand: una de las marcas de BRAND_KEYS (burgerking, mcdonalds, sushita, telepizza, honestgreens)
  brand: { type: "option", options: BRAND_KEYS },
  // category: una de CATEGORIES (main, side, drink, dessert)
  category: { type: "option", options: CATEGORIES },
  // price: numero entre 0.1 y 500 euros; decimals -> se redondea a 2 decimales (centimos)
  price: { type: "number", min: 0.1, max: 500, decimals: 2 },
};

// ---------- Esquema de la QUERY (filtros de GET /api/dishes?...) ----------
// Todos los filtros son opcionales. brand y category reutilizan la misma regla que el body.
// minPrice y maxPrice no existen en el plato: son filtros de rango (precio desde / hasta).
const dishQuerySchema = {
  // search: texto para buscar por nombre (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  brand: dishSchema.brand,
  category: dishSchema.category,
  // minPrice / maxPrice: aqui el minimo es 0 (no 0.1) para poder decir "desde 0 euros"
  minPrice: { type: "number", min: 0, max: 500 },
  maxPrice: { type: "number", min: 0, max: 500 },
};

// options = { partial: true } en PATCH. Devuelve { valid, value, errors: [{ field, message }] }
const validateDish = (body, options) => validateBody(dishSchema, body, options);

// Filtros de GET. Primero validateQuery mira cada filtro por separado, y despues
// comprobamos algo que mezcla DOS campos y que el esquema no sabe expresar:
// el precio minimo no puede ser mayor que el maximo (?minPrice=20&maxPrice=5 no tiene sentido).
function validateDishQuery(query) {
  const check = validateQuery(dishQuerySchema, query);
  // Sacamos los dos precios ya convertidos a numero (undefined si no venian o estaban mal)
  const { minPrice, maxPrice } = check.value;
  // Solo se compara si llegan los dos
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    check.errors.push({ field: "minPrice", message: "minPrice cannot be greater than maxPrice" });
    // Como hemos añadido un error a mano, hay que poner valid a false a mano tambien
    check.valid = false;
  }
  return check;
}

module.exports = { validateDish, validateDishQuery };

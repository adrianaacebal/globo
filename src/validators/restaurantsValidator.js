// Validator de restaurants: body de POST/PUT/PATCH y filtros de GET /api/restaurants?...
// Las listas de opciones validas (marcas, tipos, zonas) estan en constants.js, asi no se repiten
const {BRAND_KEYS, TYPES,  AREAS} = require("../constants");
const { validateBody, validateQuery } = require("./common");
// El trabajo de verdad lo hacen validateBody y validateQuery (common.js); aqui solo decimos las reglas.
// El validator devuelve { valid, value, errors } al controlador y NUNCA responde al navegador:
// el res.status(400) lo pone el controlador (restaurantsController.js).

// sirve para crear o cambiar una variable (POST,PUT,Patch)
// ---------- Esquema del BODY ----------
// En POST/PUT todos los campos son obligatorios; en PATCH ({ partial: true }) solo los que se manden.
const restaurantSchema = {
    // name: texto de 2 a 60 caracteres
    name: {type: "text", min:2 , max:60},
    // brand: una de las marcas de BRAND_KEYS (burgerking, mcdonalds, sushita, telepizza, honestgreens)
    brand: {type: "option", options: BRAND_KEYS},
    // delivery: true si hace envios a domicilio, false si solo es para recoger
    delivery: {type: "boolean"},
    // area: zona de Madrid, una de AREAS
    area: {type: "option", options: AREAS},
    // type: tipo de comida, uno de TYPES (burger, pizza, sushi, vegan)
    type: {type: "option", options: TYPES},
    // lat / lon: coordenadas para el mapa. La latitud va de -90 a 90 y la longitud de -180 a 180
    lat: {type: "number", min:-90, max:90},
    lon: {type: 'number', min:-180, max:180}
 }
// sirve para filtrar (GET /api/restaurants?...)
// ---------- Esquema de la QUERY ----------
// Todos los filtros son opcionales y reutilizan las reglas del body.
// delivery llega como texto en la URL (?delivery=true) y validateQuery lo convierte en booleano.
const restaurantQuerySchema = {
  // search: texto para buscar por nombre (de 1 a 60 caracteres)
  search: { type: "text", min: 1, max: 60 },
  brand: restaurantSchema.brand,
  area: restaurantSchema.area,
  delivery: restaurantSchema.delivery,
  type: restaurantSchema.type
};

// validateRestaurant(req.body)                    -> para POST y PUT (todo obligatorio)
// validateRestaurant(req.body, { partial: true }) -> para PATCH (solo lo que se mande)
// validateRestaurantQuery(req.query)              -> para GET con filtros
// Las tres devuelven { valid, value, errors } y el controlador decide que contestar.
const validateRestaurant = (body, options) => validateBody(restaurantSchema, body, options);
const validateRestaurantQuery = (query) => validateQuery(restaurantQuerySchema, query);

module.exports = { validateRestaurant, validateRestaurantQuery };


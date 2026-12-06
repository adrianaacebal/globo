// const   Es solo la palabra que sirve para crear una variable. Con const puedes guardar cualquier cosa, no solo listas
// const , crea una variable que no puede cambiar de valor , y que pertenece al servidor (backend)
// Marcas que tenemos en la aplicación, con su nombre completo para mostrar en el cliente
//
// =====================================================================================
// constants.js: LISTAS FIJAS de valores permitidos (marcas, zonas, estados...).
// No forma parte directa del flujo (crud.js -> app.js -> middleware -> routes -> controller
// -> validator -> store), sino que lo USAN otros archivos: sobre todo los validators,
// para comprobar que un dato (por ejemplo el area) es uno de los valores permitidos.
// Tenerlas en un solo sitio evita escribir la misma lista en varios archivos.
// =====================================================================================

// BRANDS es un objeto: a la izquierda la "clave" interna (sin espacios ni mayusculas)
// y a la derecha el nombre bonito que se enseña al usuario.
const BRANDS = {
  burgerking: "Burger King",
  mcdonalds: "McDonald's",
  sushita: "Sushita",
  telepizza: "Telepizza",
  honestgreens: "Honest Greens",
};

// Object.keys saca solo las claves del objeto -> ["burgerking", "mcdonalds", "sushita", ...]
const BRAND_KEYS = Object.keys(BRANDS);
// Areas 
const AREAS = ["Centro", "Chamartín", "Chamberí", "Fuencarral", "Moncloa", "Retiro", "Tetuán"];
// Tipos de comida
const TYPES = ["burger", "pizza", "sushi", "vegan"];
// Categorías de platos
const CATEGORIES = ["main", "side", "drink", "dessert"];
// Tipos de pedido
const ORDER_TYPES = ["delivery", "pickup"];

// Vehiculos de los repartidores
const VEHICLES = ["bike", "motorbike", "car"];
// Estados de un pedido
const ORDER_STATUSES = ["pending", "preparing", "on-the-way", "delivered", "cancelled"];
// A que pedidos se aplica un cupon
// Los "..." (spread) copian los elementos de ORDER_TYPES dentro de esta lista:
// el resultado es ["all", "delivery", "pickup"]
const COUPON_ORDER_TYPES = ["all", ...ORDER_TYPES];

// Tipos de reclamacion (los mismos que el <select> de complaint.html)
const COMPLAINT_TYPES = ["delivery", "food", "payment", "other"];
// Estados de una reclamacion
const COMPLAINT_STATUSES = ["open", "in progress", "resolved"];
// Temas de un mensaje de contacto
const MESSAGE_SUBJECTS = ["order", "restaurant", "account", "other"];
// Estados de un mensaje de contacto
const MESSAGE_STATUSES = ["new", "read", "answered"];

// en Node cada archivo es un módulo (module) y exports es para que las constantes se 'saquen a fuera' y otros modulos puedan usarlas.
// Otro archivo las recoge asi: const { AREAS, TYPES } = require("./constants");
// (BRANDS no se exporta: fuera solo hacen falta sus claves, BRAND_KEYS)
module.exports = {
  BRAND_KEYS,
  AREAS,
  TYPES,
  CATEGORIES,
  ORDER_TYPES,
  VEHICLES,
  ORDER_STATUSES,
  COUPON_ORDER_TYPES,
  COMPLAINT_TYPES,
  COMPLAINT_STATUSES,
  MESSAGE_SUBJECTS,
  MESSAGE_STATUSES,
};

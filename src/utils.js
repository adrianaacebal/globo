// =====================================================================================
// utils.js: pequeñas funciones de AYUDA reutilizables (tratar textos, redondear, contar).
// No es un paso del flujo (crud.js -> app.js -> middleware -> routes -> controller
// -> validator -> store): la usan sobre todo los validators y los controladores
// cuando necesitan comparar textos o calcular estadisticas (/stats).
// =====================================================================================
// Traemos solo BRAND_KEYS de constants.js (las claves de las marcas: "burgerking", "mcdonalds"...)
const { BRAND_KEYS } = require("./constants");

// Normaliza texto para comparar: minusculas, sin tildes, sin espacios ni apostrofes
// ("McDonald's" -> "mcdonalds", "Chamberí" -> "chamberi")
// Parametro: text (cualquier valor). Devuelve: un texto "limpio" para comparar.
function normalize(text) {
  // text ?? "" -> si text es null o undefined usamos "" (asi nunca falla). String() lo pasa a texto.
  return String(text ?? "")
    .toLowerCase() // todo a minusculas
    // NFD separa cada letra de su tilde ("í" -> "i" + tilde suelta)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    // la linea de arriba borra esas tildes sueltas; esta borra todo lo que no sea letra a-z o numero
    .replace(/[^a-z0-9]/g, "");
}

// Busca un valor en una lista fija sin importar mayusculas/tildes y devuelve el valor oficial
// pickOption(AREAS, "chamberi") -> "Chamberí"   ·   pickOption(AREAS, "Paris") -> undefined
// Parametros: options (la lista permitida, p. ej. AREAS) y value (lo que escribio el usuario)
// Devuelve: el valor tal y como esta en la lista, o undefined si no esta
function pickOption(options, value) {
  const wanted = normalize(value);
  // find devuelve el PRIMER elemento que cumple la condicion (o undefined si ninguno)
  return options.find((option) => normalize(option) === wanted);
}

// Marca a partir de un nombre de local: "Telepizza Gran Vía" -> "telepizza"
// Parametro: name (nombre del restaurante). Devuelve: la clave de la marca o undefined
function brandKeyFromName(name) {
  const clean = normalize(name); // "Telepizza Gran Vía" -> "telepizzagranvia"
  // Buscamos la marca con la que EMPIEZA el nombre limpio. Si el nombre esta vacio -> undefined
  return clean ? BRAND_KEYS.find((key) => clean.startsWith(key)) : undefined;
}

// Redondea a 2 decimales (para precios): 12.3456 -> 12.35
// Truco: multiplicamos por 100, redondeamos al entero y volvemos a dividir entre 100
const round2 = (n) => Math.round(n * 100) / 100;

// Cuenta cuantos hay de cada valor: countBy(restaurantes, "area") -> { Centro: 4, Retiro: 2, ... }
// Parametros: list (array de objetos) y field (nombre del campo a contar)
// Devuelve: un objeto { valor: cantidad }
function countBy(list, field) {
  // reduce recorre la lista acumulando el resultado en "acc" (empieza siendo {} vacio)
  return list.reduce((acc, item) => {
    // si el valor aun no estaba contado vale 0 (por el || 0), y le sumamos 1
    acc[item[field]] = (acc[item[field]] || 0) + 1;
    return acc; // devolvemos el acumulador para la siguiente vuelta
  }, {});
}

module.exports = { normalize, pickOption, brandKeyFromName, round2, countBy };

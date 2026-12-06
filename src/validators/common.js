// Validacion comun de body y query (la usan los validators de cada recurso).
// Devuelve TODOS los problemas a la vez: { valid, value, errors }
// - valid:  true si no hay ningun error
// - value:  solo los campos conocidos y ya limpios (los desconocidos y el id se ignoran)
// - errors: [ { field, message }, ... ]  (vacio si todo esta bien)
//
// Tipos de regla: text (min, max, uppercase) · number (min, max, integer, decimals)
//                 boolean · option (options) · email · date (notFuture)
// Cualquier regla puede llevar optional: true, o default: valor (se usa si el campo no llega en POST/PUT)
//
// ¿Que es un "schema" (esquema)? Es un objeto que dice, campo a campo, como tiene que ser el dato.
// Ejemplo:  { name: { type: "text", min: 2, max: 60 }, price: { type: "number", min: 0.1, max: 500 } }
//   -> "name" tiene que ser un texto de 2 a 60 letras y "price" un numero entre 0.1 y 500.
// Cada recurso (restaurants, dishes, orders...) tiene su propio fichero *Validator.js con sus esquemas,
// y todos usan las dos funciones de este fichero: validateBody (para el body) y validateQuery (para la query).
//
// IMPORTANTE: el validator NUNCA responde al navegador (aqui no hay req ni res).
// Solo devuelve { valid, value, errors } al controlador, y es el controlador el que decide:
//   if (!valid) return res.status(400).json({ errors });
// Asi la validacion se puede probar sola (en los tests) sin levantar el servidor.

// pickOption: busca el valor en la lista de opciones sin mirar mayusculas ni tildes ("chamberi" -> "Chamberí")
// round2: redondea a 2 decimales (7.456 -> 7.46)
const { pickOption, round2 } = require("../utils");

// Expresion regular para el email: "algo" + @ + "algo" + . + "algo", sin espacios.
// No es perfecta, pero es suficiente para pillar errores tipicos ("ana@", "ana.com", "ana @mail.com").
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Expresion regular para la fecha: 4 cifras - 2 cifras - 2 cifras (p. ej. 2026-11-08)
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// ---------- Reglas por tipo de campo ----------
// Devuelve { value } si el dato es correcto o { error: "mensaje" } si no
// Parametros:
//   field     -> nombre del campo (solo para escribir el mensaje de error, p. ej. "price")
//   rule      -> la regla de ese campo sacada del esquema, p. ej. { type: "number", min: 0.1, max: 500 }
//   raw       -> el dato "en bruto", tal cual llega del cliente (sin comprobar todavia)
//   fromQuery -> true si el dato viene de la URL (?paid=true). Solo cambia como se leen los booleanos.
function checkField(field, rule, raw, { fromQuery = false } = {}) {
  // Si en la URL se repite un parametro (?area=Centro&area=Retiro), Express lo convierte en un array.
  // No lo aceptamos: cada campo tiene que tener un solo valor.
  if (Array.isArray(raw)) return { error: `${field} must be a single value` };

  // TEXTO: tiene que ser un string. Se le quitan los espacios del principio y del final (trim)
  // y despues se mira que su longitud este entre min y max.
  // uppercase: true -> se guarda en mayusculas (lo usan los codigos de cupon).
  if (rule.type === "text") {
    if (typeof raw !== "string") return { error: `${field} must be text` };
    const text = raw.trim();
    // Ojo: se mide la longitud DESPUES del trim, asi "   " (solo espacios) no cuenta como texto valido
    if (text.length < rule.min || text.length > rule.max) {
      return { error: `${field} must be between ${rule.min} and ${rule.max} characters` };
    }
    return { value: rule.uppercase ? text.toUpperCase() : text };
  }

  // NUMERO: comprobamos que sea un numero de verdad, si hace falta que sea entero (integer),
  // y que este entre min y max. decimals -> se redondea antes de guardarlo.
  if (rule.type === "number") {
    // Se aceptan numeros y textos numericos ("7.5"), porque los formularios mandan texto
    // Esta linea se lee asi:
    //   - si ya es un numero          -> lo usamos tal cual
    //   - si es un texto con algo     -> lo convertimos con Number("7.5") = 7.5
    //   - en cualquier otro caso      -> NaN ("Not a Number"), que dara error justo debajo
    // (El texto vacio "" se manda a NaN a proposito, porque Number("") daria 0 y eso enganaria.)
    const n = typeof raw === "number" ? raw : typeof raw === "string" && raw.trim() !== "" ? Number(raw) : NaN;
    // Number.isFinite descarta NaN y tambien Infinity (p. ej. Number("abc") o 1e999)
    if (!Number.isFinite(n)) return { error: `${field} must be a number` };
    // integer: true -> no se permiten decimales (un id o unas estrellas no pueden ser 2.5)
    if (rule.integer && !Number.isInteger(n)) return { error: `${field} must be a whole number` };
    if (n < rule.min || n > rule.max) return { error: `${field} must be between ${rule.min} and ${rule.max}` };
    // Si la regla tiene "decimals", se redondea con round2 (a 2 decimales): 9.999 -> 10
    // Nota: round2 siempre redondea a 2 decimales, aunque la regla diga decimals: 1 (riders.rating).
    return { value: rule.decimals !== undefined ? round2(n) : n };
  }

  // BOOLEANO: true o false
  if (rule.type === "boolean") {
    // En el body solo vale true o false. En la query todo llega como texto: "true" / "false"
    // (en el body NO aceptamos "true" en texto: el JSON ya sabe mandar booleanos de verdad)
    if (typeof raw === "boolean") return { value: raw };
    // raw === "true" da true y "false" da false: asi pasamos del texto al booleano de verdad
    if (fromQuery && (raw === "true" || raw === "false")) return { value: raw === "true" };
    return { error: `${field} must be true or false` };
  }

  // OPCION: el valor tiene que ser uno de la lista rule.options (p. ej. las zonas o las marcas).
  // pickOption no mira mayusculas ni tildes, y devuelve la opcion ESCRITA COMO EN LA LISTA,
  // asi "CHAMBERI" se guarda como "Chamberí" y todos los datos quedan iguales.
  if (rule.type === "option") {
    const option = typeof raw === "string" ? pickOption(rule.options, raw) : undefined;
    // Si no esta en la lista, el mensaje de error dice cuales son las opciones validas
    if (!option) return { error: `${field} must be one of: ${rule.options.join(", ")}` };
    return { value: option };
  }

  // Email: se guarda en minusculas para que Ana@Mail.com y ana@mail.com sean el mismo
  if (rule.type === "email") {
    // Si no es texto usamos "" (texto vacio), que no cumple EMAIL_RE y dara error
    const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
    // Maximo 100 caracteres y tiene que tener la forma algo@algo.algo
    if (email.length > 100 || !EMAIL_RE.test(email)) return { error: `${field} must be a valid email` };
    return { value: email };
  }

  // Fecha "AAAA-MM-DD" (lo que manda <input type="date">). notFuture: no puede ser despues de hoy
  if (rule.type === "date") {
    const text = typeof raw === "string" ? raw.trim() : "";
    // Creamos una fecha a las 00:00 en hora UTC (la "Z" del final) para que la zona horaria
    // del ordenador no cambie el dia.
    const date = new Date(text + "T00:00:00Z");
    // La fecha es valida solo si se cumplen las 3 cosas:
    //   1) tiene la forma AAAA-MM-DD (DATE_RE)
    //   2) JavaScript la entiende (si no, getTime() da NaN)
    //   3) al volver a escribirla sale EXACTAMENTE igual. Esto pilla fechas que no existen:
    //      "2026-02-30" JavaScript la convierte en "2026-03-02", que ya no es igual -> error
    if (!DATE_RE.test(text) || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== text) {
      return { error: `${field} must be a date like 2026-11-08` };
    }
    // notFuture: comparamos con la fecha de hoy en el mismo formato "AAAA-MM-DD".
    // Se pueden comparar como textos (>) porque en este formato el orden alfabetico = orden de fechas.
    if (rule.notFuture && text > new Date().toISOString().slice(0, 10)) {
      return { error: `${field} cannot be in the future` };
    }
    return { value: text };
  }

  // Si llegamos aqui es que en algun esquema hay un "type" mal escrito (p. ej. "txt").
  // Es un fallo del programador, no del usuario, por eso se lanza un error en vez de devolver { error }.
  throw new Error(`Unknown rule type ${rule.type}`);
}

// ---------- Funciones pequenas de ayuda ----------
// isEmpty: true si el campo "no tiene nada": no llega (undefined), es null, o es un texto solo con espacios
const isEmpty = (raw) => raw === undefined || raw === null || (typeof raw === "string" && raw.trim() === "");
// isPlainObject: true si x es un objeto normal { ... }. Ojo: en JavaScript null y los arrays
// tambien son "object", por eso se descartan a mano.
const isPlainObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);
// result: monta la respuesta final. valid es true solo si la lista de errores esta vacia.
const result = (value, errors) => ({ valid: errors.length === 0, value, errors });

// ---------- Validar el BODY (POST, PUT y PATCH) ----------
// El body es el JSON que manda el formulario para crear o cambiar algo.
//   - POST / PUT  -> partial = false: TODOS los campos del esquema son obligatorios
//                    (salvo los que tienen optional o default)
//   - PATCH       -> partial = true: solo se mandan los campos que se quieren cambiar
// partial = true en PATCH: los campos que no vienen no son obligatorios
function validateBody(schema, body, { partial = false } = {}) {
  // Si el body no es un objeto (p. ej. un array o un texto), no hay nada que mirar
  if (!isPlainObject(body)) return result({}, [{ field: "body", message: "Body must be a JSON object" }]);

  const value = {};    // aqui vamos guardando los campos ya comprobados y limpios
  const errors = [];   // aqui vamos guardando todos los errores (no paramos en el primero)
  // Recorremos los campos DEL ESQUEMA (no los del body). Por eso los campos que no estan en el
  // esquema (p. ej. "id" o "hacker: true") se ignoran solos: nunca llegan a value.
  for (const [field, rule] of Object.entries(schema)) {
    const raw = body[field];
    // En PATCH, si un campo no viene, se deja como esta (no se toca y no es un error)
    if (raw === undefined && partial) continue;
    // Campo vacio: puede tener valor por defecto, ser opcional (null) o ser obligatorio (error)
    if (isEmpty(raw)) {
      // Un campo opcional vacio se guarda como null (p. ej. un pedido para recoger no tiene repartidor)
      if (rule.default !== undefined) value[field] = rule.default;   // p. ej. status "open"
      else if (rule.optional) value[field] = null;
      else errors.push({ field, message: `${field} is required` });
      continue;   // pasamos al siguiente campo
    }
    // El campo tiene algo: lo comprobamos segun su tipo (text, number, option...)
    const check = checkField(field, rule, raw);
    // Si esta mal, guardamos el error con el nombre del campo (el front lo pinta debajo de ese input).
    // Si esta bien, guardamos el valor ya limpio (sin espacios, redondeado, en mayusculas...)
    if (check.error) errors.push({ field, message: check.error });
    else value[field] = check.value;
  }

  // Un PATCH que no trae ningun campo conocido (p. ej. body {} o solo { id: 3 }) no cambiaria nada,
  // asi que se avisa con un error en vez de devolver "todo bien" sin hacer nada.
  if (partial && Object.keys(value).length === 0 && errors.length === 0) {
    errors.push({ field: "body", message: `Send at least one of: ${Object.keys(schema).join(", ")}` });
  }
  return result(value, errors);
}

// ---------- Validar la QUERY (filtros de GET) ----------
// La query es lo que va despues del ? en la URL: GET /api/dishes?brand=telepizza&maxPrice=10
// Sirve para FILTRAR la lista, no para guardar nada. Por eso:
//   - ningun filtro es obligatorio (sin filtros -> se devuelve todo)
//   - todo llega como texto, por eso se pasa fromQuery: true (para leer "true"/"false")
// En la query todo es opcional; los parametros desconocidos se ignoran
function validateQuery(schema, query) {
  const value = {};
  const errors = [];
  for (const [field, rule] of Object.entries(schema)) {
    const raw = query[field];
    // Filtro que no viene o viene vacio (?area=) -> no se filtra por el, sin error
    if (raw === undefined || raw === "") continue;
    const check = checkField(field, rule, raw, { fromQuery: true });
    if (check.error) errors.push({ field, message: check.error });
    else value[field] = check.value;
  }
  // value = solo los filtros correctos, p. ej. { brand: "telepizza", maxPrice: 10 }
  return result(value, errors);
}

// Solo se exportan estas dos; checkField y las funciones de ayuda son "internas" de este fichero
module.exports = { validateBody, validateQuery };

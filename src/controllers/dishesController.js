// =====================================================================================
<<<<<<< HEAD
// CONTROLADOR DE PLATOS -> /api/dishes and GET /api/menu
// =====================================================================================
const models = require("../models");
const { validateDish, validateDishQuery } = require("../validators/dishesValidator");
const { brandKeyFromName } = require("../utils");

=======
// CONTROLADOR DE PLATOS (dishes)
// Logica de /api/dishes (platos de la carta de cada marca) y de /menu
//
// Que es un controlador: es el archivo que tiene la "logica" de un recurso. El router
// (src/routes/dishes.js) solo dice "si llega GET /api/dishes, llama a listDishes"; aqui
// dentro esta lo que se hace de verdad con esa peticion.
//
// Cada funcion recibe dos objetos que le pasa Express:
//   - req (request / peticion): lo que manda el cliente (navegador, Postman, tests...).
//       req.body  -> los datos en JSON que vienen en POST/PUT/PATCH
//       req.query -> los filtros de la URL, lo que va despues de "?" (?brand=burgerking&maxPrice=10)
//       req.id    -> el :id de la URL ya convertido a numero. Lo pone el middleware
//                    validateId (router.param("id", validateId)); si el id no es un numero
//                    entero positivo, ese middleware ya responde 400 y aqui no se llega.
//   - res (response / respuesta): lo que usamos para contestar (codigo HTTP + JSON).
//
// Flujo tipico de cada funcion:
//   1. Validar los datos con el validator (dishesValidator.js), que devuelve { valid, value, errors }.
//   2. Aplicar reglas de negocio (por ejemplo, no repetir nombre de plato en la misma marca -> 409).
//   3. Leer/escribir datos SOLO a traves de los modelos (src/models/).
//   4. Responder con el codigo HTTP adecuado.
//
// Operaciones CRUD que cubre: Create (POST), Read (GET), Update (PUT/PATCH) y Delete (DELETE).
// =====================================================================================
// models: la capa de datos (SQLite, src/models/). models.dishes tiene las funciones
// all, findById, create, replace, update, remove, list, stats, listByBrand y findDuplicate.
const models = require("../models");
// Funciones que comprueban si los datos que llegan son correctos (body y query)
const { validateDish, validateDishQuery } = require("../validators/dishesValidator");
// brandKeyFromName(nombre) -> convierte "McDonald's" en la clave de marca ("mcdonalds")
const { brandKeyFromName } = require("../utils");

// REGLA DE NEGOCIO: una marca no puede tener dos platos con el mismo nombre.
// exceptId: el id del plato que se esta editando. Al editar (PUT/PATCH) hay que excluirlo,
// porque si no el plato "chocaria consigo mismo" y siempre parecerian duplicados.
// models.dishes.findDuplicate busca en la base de datos otro plato de esa marca con el mismo nombre
// (sin importar mayusculas ni tildes) y devuelve ese plato o null.
// Boolean(...) lo convierte en true (hay duplicado) o false (no lo hay).
function isDuplicate(dish, exceptId) {
  return Boolean(models.dishes.findDuplicate(dish, exceptId));
}

// Respuestas que se repiten mucho, guardadas en funciones pequenas para no escribirlas cada vez:
// 404 Not Found -> el plato con ese id no existe.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const notFound = (res) => res.status(404).json({ error: "Dish not found" });
const duplicate = (res) =>
  res.status(409).json({ errors: [{ field: "name", message: "This brand already has a dish with that name" }] });

<<<<<<< HEAD
// GET /api/dishes?search=&brand=&category=&minPrice=&maxPrice=  -> 200 | 400
=======
// -------------------------------------------------------------------------------------
// GET /api/dishes -> 200 [ ... ]
// CRUD: Read (leer la lista de platos, con filtros opcionales en la query)
// Ejemplo: GET /api/dishes?brand=burgerking&maxPrice=10
// Respuestas:
//   200 OK          -> array JSON con los platos que cumplen los filtros (puede ser [] vacio)
//   400 Bad Request -> algun filtro no es valido (p. ej. minPrice mayor que maxPrice)
// -------------------------------------------------------------------------------------
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
function listDishes(req, res) {
  const { valid, value: filters, errors } = validateDishQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Pedimos a la base de datos los platos que cumplen los filtros y los enviamos.
  // res.json(...) sin res.status(...) responde con 200 OK por defecto.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.dishes.list(filters));
}

// GET /api/dishes/stats (same filters)  -> 200 { total, averagePrice, minPrice, maxPrice, byBrand, byCategory }
function dishStats(req, res) {
  const { valid, value: filters, errors } = validateDishQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======

  // Lista de platos que cumplen los filtros (las estadisticas se calculan solo sobre ellos)
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.dishes.stats(filters));
}

// GET /api/dishes/:id  -> 200 | 404
function getDish(req, res) {
<<<<<<< HEAD
  const dish = models.dishes.findById(req.id);
=======
  // req.id ya es un numero (lo puso validateId). Buscamos el plato en la base de datos.
  // findById devuelve el plato o null si no existe.
  const dish = models.dishes.findById(req.id);
  // Si no existe -> 404, y "return" para no seguir
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!dish) return notFound(res);
  res.json(dish);
}

// POST /api/dishes  -> 201 | 400 | 409 (the brand already has a dish with that name)
function createDish(req, res) {
  const { valid, value, errors } = validateDish(req.body);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  if (models.dishes.existsInBrand(value.brand, value.name)) return duplicate(res);
  const created = models.dishes.create(value);
=======
  // Regla de negocio: nombre repetido en la misma marca -> 409
  if (isDuplicate(value)) return duplicate(res);
  // Guardamos el plato. SQLite le asigna el id automaticamente (el cliente no lo elige)
  const created = models.dishes.create(value);
  // Respondemos:
  //   status(201)  -> 201 Created: "se ha creado algo nuevo"
  //   location(...) -> anade la cabecera HTTP "Location" con la URL del recurso nuevo,
  //                    por ejemplo /api/dishes/12 (req.baseUrl vale "/api/dishes")
  //   json(created) -> en el cuerpo enviamos el plato creado, ya con su id
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT /api/dishes/:id  -> 200 | 400 | 404 | 409
function replaceDish(req, res) {
<<<<<<< HEAD
  if (!models.dishes.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateDish(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.dishes.existsInBrand(value.brand, value.name, req.id)) return duplicate(res);
=======
  // Primero comprobamos que el plato existe; si no, 404 y terminamos
  if (!models.dishes.findById(req.id)) return notFound(res);
  // Validamos el body completo (como en POST: todos los campos obligatorios)
  const { valid, value, errors } = validateDish(req.body);
  if (!valid) return res.status(400).json({ errors });
  // Comprobamos duplicados, pero excluyendo este mismo plato (req.id)
  if (isDuplicate(value, req.id)) return duplicate(res);
  // replace sustituye todos los campos del plato y devuelve el plato nuevo -> 200 por defecto
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.dishes.replace(req.id, value));
}

// PATCH /api/dishes/:id  -> 200 | 400 | 404 | 409
function updateDish(req, res) {
<<<<<<< HEAD
=======
  // Guardamos el plato actual porque lo necesitamos para comprobar duplicados
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  const current = models.dishes.findById(req.id);
  if (!current) return notFound(res);
  const { valid, value, errors } = validateDish(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  const result = { ...current, ...value }; // check the dish as it will end up
  if (models.dishes.existsInBrand(result.brand, result.name, req.id)) return duplicate(res);
=======
  // { ...current, ...value } mezcla el plato actual con los cambios (los cambios ganan).
  // Asi, si solo se cambia la marca o solo el nombre, se comprueba el resultado final.
  if (isDuplicate({ ...current, ...value }, req.id)) return duplicate(res);
  // update cambia solo los campos recibidos y devuelve el plato actualizado -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.dishes.update(req.id, value));
}

// DELETE /api/dishes/:id  -> 204 | 404  (old orders keep the dish name: order_items.dish_id SET NULL)
function deleteDish(req, res) {
<<<<<<< HEAD
  if (!models.dishes.remove(req.id)) return notFound(res);
  res.status(204).end();
}

// GET /api/menu?restaurant=McDonald's  -> 200 the dishes of that brand | 400 | 404
function getMenu(req, res) {
  const { restaurant } = req.query;
  if (typeof restaurant !== "string" || !restaurant.trim()) {
    return res.status(400).json({ errors: [{ field: "restaurant", message: "restaurant is required" }] });
  }
  const brand = brandKeyFromName(restaurant);
  if (!brand) return res.status(404).json({ error: "Restaurant not found" });
  res.json(models.dishes.listByBrand(brand));
}

module.exports = { listDishes, dishStats, getDish, createDish, replaceDish, updateDish, deleteDish, getMenu };
=======
  // remove devuelve true si lo ha borrado y false si no existia -> en ese caso 404
  if (!models.dishes.remove(req.id)) return notFound(res);
  // 204 No Content: "todo ha ido bien, pero no hay nada que devolver" (el plato ya no existe).
  // Por eso no se usa .json(...): .end() termina la respuesta sin cuerpo.
  res.status(204).end();
}

// Exportamos las funciones para que el router (src/routes/dishes.js) pueda usarlas
module.exports = { listDishes, dishStats, getDish, createDish, replaceDish, updateDish, deleteDish };
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

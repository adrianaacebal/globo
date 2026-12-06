// =====================================================================================
<<<<<<< HEAD
// CONTROLADOR DE RESTAURANTES -> /api/restaurants (main resource)
// =====================================================================================
// routes -> controllers -> models -> database. The controller validates (validators/),
// asks the model (models/restaurantsModel.js) and picks the HTTP status. It never writes SQL.
// The filters and /stats run in SQL inside the model (WHERE ... LIKE ?, GROUP BY, COUNT).
// Writing (POST/PUT/PATCH/DELETE) is for admins only: see routes/restaurants.js.
// =====================================================================================
const models = require("../models");
=======
// CONTROLADOR DE RESTAURANTES (restaurants)
// Logica de /api/restaurants (los locales de cada marca: nombre, zona, si hacen delivery...)
//
// Que es un controlador: el router (src/routes/restaurants.js) solo conecta cada URL con
// una funcion; aqui esta lo que hace cada funcion con la peticion.
//
// Cada funcion recibe:
//   - req (peticion): req.body (datos JSON en POST/PUT/PATCH), req.query (filtros de la URL
//     despues de "?") y req.id (el :id de la URL ya como numero; lo pone el middleware
//     validateId, que responde 400 si el id no es un entero positivo).
//   - res (respuesta): para contestar con un codigo HTTP y un JSON.
//
// Pasos tipicos: validar con restaurantsValidator.js -> usar el modelo (src/models/restaurantsModel.js,
// el unico que escribe SQL) -> responder con el codigo adecuado. Cubre todo el CRUD.
// =====================================================================================
// models: la capa de datos (SQLite). models.restaurants tiene all, findById, create, replace,
// update, remove y ademas list(filtros) y stats(filtros), que filtran y cuentan en SQL.
const models = require("../models");
// Validators: comprueban el body (validateRestaurant) y los filtros de la query (validateRestaurantQuery)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const { validateRestaurant, validateRestaurantQuery } = require("../validators/restaurantsValidator");

const notFound = (res) => res.status(404).json({ error: "Restaurant not found" });

// GET /api/restaurants/stats?brand=&area=&type=&delivery=&search=  -> 200 | 400
function restaurantStats(req, res) {
  const { valid, value: filters, errors } = validateRestaurantQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // El modelo calcula todo en SQL con los mismos filtros (WHERE ... LIKE ?, COUNT, SUM, GROUP BY):
  //   total        -> cuantos restaurantes hay
  //   withDelivery -> cuantos hacen delivery
  //   byBrand / byArea / byType -> cuantos hay de cada marca, zona y tipo de comida
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.restaurants.stats(filters));
}

// GET /api/restaurants?brand=&area=&type=&delivery=&search=  -> 200 [ ... ] | 400
function listRestaurants(req, res) {
  const { valid, value: filters, errors } = validateRestaurantQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // El filtrado lo hace la base de datos: el modelo construye un WHERE con un ? por filtro.
  // search busca el texto dentro del nombre sin importar mayusculas ni tildes (normalize(name) LIKE ?).
  // 200 OK por defecto con la lista filtrada
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.restaurants.list(filters));
}

// GET /api/restaurants/:id  -> 200 | 404 (400 from validateId)
function getRestaurant(req, res) {
<<<<<<< HEAD
  const restaurant = models.restaurants.findById(req.id);
=======
  // Buscamos por id en la base de datos: devuelve el restaurante o null
  const restaurant = models.restaurants.findById(req.id);
  // No existe -> 404 (return para parar aqui)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!restaurant) return notFound(res);
  res.json(restaurant);
}

// POST /api/restaurants  -> 201 + Location | 400
function createRestaurant(req, res) {
  const { valid, value, errors } = validateRestaurant(req.body);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  const created = models.restaurants.create(value);
=======
  // Lo guardamos en la base de datos, que le pone un id nuevo automaticamente
  const created = models.restaurants.create(value);
  // 201 Created + cabecera "Location" con la URL del nuevo recurso (p. ej. /api/restaurants/9)
  // req.baseUrl es la parte de la URL donde esta montado el router: "/api/restaurants"
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT /api/restaurants/:id  (every field)  -> 200 | 400 | 404
function replaceRestaurant(req, res) {
<<<<<<< HEAD
  if (!models.restaurants.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRestaurant(req.body);
  if (!valid) return res.status(400).json({ errors });
=======
  // Primero comprobamos que existe; si no, 404
  if (!models.restaurants.findById(req.id)) return notFound(res);
  // Validamos el body completo (todos los campos obligatorios, como en POST)
  const { valid, value, errors } = validateRestaurant(req.body);
  if (!valid) return res.status(400).json({ errors });
  // replace sustituye todos los campos (el id se mantiene) y devuelve el resultado -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.restaurants.replace(req.id, value));
}

// PATCH /api/restaurants/:id  (only the fields sent)  -> 200 | 400 | 404
function updateRestaurant(req, res) {
<<<<<<< HEAD
  if (!models.restaurants.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRestaurant(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
=======
  // Si no existe -> 404
  if (!models.restaurants.findById(req.id)) return notFound(res);
  // { partial: true }: los campos que no se envian no son obligatorios
  const { valid, value, errors } = validateRestaurant(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // update cambia solo los campos recibidos y devuelve el restaurante actualizado -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.restaurants.update(req.id, value));
}

// DELETE /api/restaurants/:id  -> 204 | 404
// 409 if it still has orders (orders.restaurant_id is ON DELETE RESTRICT): the error
// handler turns the SQLite constraint error into that 409. Its reviews go with it (CASCADE).
function deleteRestaurant(req, res) {
<<<<<<< HEAD
  if (!models.restaurants.remove(req.id)) return notFound(res);
=======
  // remove devuelve true si lo borro y false si no existia -> 404
  if (!models.restaurants.remove(req.id)) return notFound(res);
  // 204 No Content: ha ido bien pero no hay nada que devolver, por eso .end() sin JSON
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(204).end();
}

module.exports = { listRestaurants, restaurantStats, getRestaurant, createRestaurant, replaceRestaurant, updateRestaurant, deleteRestaurant };

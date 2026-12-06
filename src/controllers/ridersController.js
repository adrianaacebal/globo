// =====================================================================================
<<<<<<< HEAD
// CONTROLADOR DE REPARTIDORES -> /api/riders (admin only, see routes/riders.js)
// =====================================================================================
const models = require("../models");
const { validateRider, validateRiderQuery } = require("../validators/ridersValidator");

=======
// CONTROLADOR DE REPARTIDORES (riders)
// Logica de /api/riders (las personas que llevan los pedidos: nombre, vehiculo, zona,
// si estan disponibles y su valoracion media de 0 a 5).
//
// Que es un controlador: el router (src/routes/riders.js) solo conecta cada URL con una
// funcion; aqui esta lo que se hace con cada peticion.
//
// Cada funcion recibe:
//   - req (peticion): req.body (datos JSON en POST/PUT/PATCH), req.query (filtros de la URL
//     despues de "?") y req.id (el :id de la URL ya como numero; lo pone el middleware
//     validateId, que responde 400 si el id no es un entero positivo).
//   - res (respuesta): para contestar con un codigo HTTP y un JSON.
//
// Pasos tipicos: validar con ridersValidator.js -> usar el modelo (src/models/, el unico que escribe SQL)
// -> responder con el codigo adecuado. Cubre todo el CRUD: Create, Read, Update y Delete.
// Relacion con otro recurso: los pedidos (orders) tienen un riderId. Si se borra un
// repartidor, sus pedidos se quedan sin repartidor (ver deleteRider).
// =====================================================================================

// models: la capa de datos (SQLite, src/models/) (models.riders y models.orders)
const models = require("../models");
// Validators: comprueban el body (validateRider) y los filtros de la query (validateRiderQuery)
const { validateRider, validateRiderQuery } = require("../validators/ridersValidator");


// Respuesta 404 Not Found reutilizable: el repartidor con ese id no existe
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const notFound = (res) => res.status(404).json({ error: "Rider not found" });

function listRiders(req, res) {
  const { valid, value: filters, errors } = validateRiderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Los repartidores que cumplen los filtros (el WHERE lo hace la base de datos) -> 200 por defecto (res.json sin status)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.riders.list(filters));
}

function riderStats(req, res) {
  const { valid, value: filters, errors } = validateRiderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Repartidores que cumplen los filtros
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.riders.stats(filters));
}

function getRider(req, res) {
<<<<<<< HEAD
  const rider = models.riders.findById(req.id);
=======
  // findById devuelve el repartidor o null si no existe
  const rider = models.riders.findById(req.id);
  // No existe -> 404 y return para parar
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!rider) return notFound(res);
  res.json(rider);
}

function createRider(req, res) {
  const { valid, value, errors } = validateRider(req.body);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  const created = models.riders.create(value);
=======
  // Guardamos en la base de datos, que le asigna un id nuevo
  const created = models.riders.create(value);
  // 201 Created + cabecera "Location" con la URL del nuevo repartidor (p. ej. /api/riders/7)
  // y en el cuerpo el repartidor creado. req.baseUrl vale "/api/riders"
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceRider(req, res) {
<<<<<<< HEAD
  if (!models.riders.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRider(req.body);
  if (!valid) return res.status(400).json({ errors });
=======
  // Si no existe -> 404
  if (!models.riders.findById(req.id)) return notFound(res);
  // Validamos el body completo (todos los campos obligatorios)
  const { valid, value, errors } = validateRider(req.body);
  if (!valid) return res.status(400).json({ errors });
  // replace sustituye todos los campos y devuelve el repartidor nuevo -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.riders.replace(req.id, value));
}

function updateRider(req, res) {
<<<<<<< HEAD
  if (!models.riders.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRider(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
=======
  // Si no existe -> 404
  if (!models.riders.findById(req.id)) return notFound(res);
  // { partial: true }: los campos que no llegan no son obligatorios
  const { valid, value, errors } = validateRider(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // update cambia solo esos campos y devuelve el repartidor actualizado -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.riders.update(req.id, value));
}

// DELETE -> 204. Its orders stay without a rider: the database does it (rider_id ON DELETE SET NULL),
// which replaces the loop Practice 1 needed here.
function deleteRider(req, res) {
<<<<<<< HEAD
  if (!models.riders.remove(req.id)) return notFound(res);
=======
  // remove devuelve true si lo borro y false si no existia -> 404
  if (!models.riders.remove(req.id)) return notFound(res);
  // REGLA DE NEGOCIO (relacion con pedidos): buscamos los pedidos que tenian a este repartidor
  // (filter por riderId) y a cada uno le ponemos riderId: null con update. Asi ningun pedido
  // queda apuntando a un repartidor que ya no existe.
  // Sus pedidos se quedan sin repartidor (rider_id = NULL): lo hace la base de datos sola,
  // por el ON DELETE SET NULL de la clave foranea (migrations/001_init.sql).
  // 204 No Content: todo bien pero no hay nada que devolver, por eso .end() sin JSON
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(204).end();
}

module.exports = { listRiders, riderStats, getRider, createRider, replaceRider, updateRider, deleteRider };

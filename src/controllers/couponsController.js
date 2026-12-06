// =====================================================================================
<<<<<<< HEAD
// CONTROLADOR DE CUPONES -> /api/coupons (admin only)
// =====================================================================================
const models = require("../models");
const { validateCoupon, validateCouponQuery } = require("../validators/couponsValidator");

=======
// CONTROLADOR DE CUPONES (coupons)
// Logica de /api/coupons (cupones de descuento que se usan al pedir en order.html)
//
// Cada cupon tiene: code (p. ej. "GLOBO20"), percent (% de descuento), active (si se puede
// usar) y orderType (a que pedidos se aplica: all, delivery o pickup).
//
// Que es un controlador: el router (src/routes/coupons.js) solo conecta cada URL con una
// funcion; aqui esta lo que se hace con cada peticion.
//
// Cada funcion recibe:
//   - req (peticion): req.body (datos JSON en POST/PUT/PATCH), req.query (filtros de la URL
//     despues de "?") y req.id (el :id de la URL ya como numero; lo pone el middleware
//     validateId, que responde 400 si el id no es un entero positivo).
//   - res (respuesta): para contestar con un codigo HTTP y un JSON.
//
// Pasos tipicos: validar con couponsValidator.js -> reglas de negocio (codigo repetido -> 409)
// -> usar el modelo (src/models/, el unico que escribe SQL) -> responder. Cubre todo el CRUD.
// =====================================================================================
// models: la capa de datos (SQLite, src/models/). models.coupons tiene all, findById, create, replace, update, remove
const models = require("../models");
// Validators: comprueban el body (validateCoupon) y los filtros de la query (validateCouponQuery)
const { validateCoupon, validateCouponQuery } = require("../validators/couponsValidator");

// REGLA DE NEGOCIO: dos cupones no pueden tener el mismo codigo (exceptId: el que se esta editando).
// Al editar se excluye el propio cupon para que no "choque consigo mismo".
// find devuelve el primer cupon que cumple la condicion (o undefined); Boolean lo pasa a true/false.
const isDuplicate = (code, exceptId) => Boolean(models.coupons.findByCode(code, exceptId));

// Respuestas reutilizables:
// 404 Not Found -> no existe el cupon con ese id
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const notFound = (res) => res.status(404).json({ error: "Coupon not found" });
const duplicate = (res) =>
  res.status(409).json({ errors: [{ field: "code", message: "A coupon with that code already exists" }] });

function listCoupons(req, res) {
  const { valid, value: filters, errors } = validateCouponQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Los cupones que cumplen los filtros (el WHERE lo hace la base de datos) -> 200 por defecto (res.json sin status)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.coupons.list(filters));
}

function couponStats(req, res) {
  const { valid, value: filters, errors } = validateCouponQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Cupones que cumplen los filtros
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.coupons.stats(filters));
}

function getCoupon(req, res) {
<<<<<<< HEAD
  const coupon = models.coupons.findById(req.id);
=======
  // findById devuelve el cupon o null si no existe
  const coupon = models.coupons.findById(req.id);
  // No existe -> 404 y return para parar
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!coupon) return notFound(res);
  res.json(coupon);
}

function createCoupon(req, res) {
  const { valid, value, errors } = validateCoupon(req.body);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  if (models.coupons.codeExists(value.code)) return duplicate(res);
  const created = models.coupons.create(value);
=======
  // Regla de negocio: codigo repetido -> 409
  if (isDuplicate(value.code)) return duplicate(res);
  // Guardamos en la base de datos, que le asigna un id nuevo
  const created = models.coupons.create(value);
  // 201 Created + cabecera "Location" con la URL del nuevo cupon (p. ej. /api/coupons/5)
  // y en el cuerpo el cupon creado. req.baseUrl vale "/api/coupons"
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceCoupon(req, res) {
<<<<<<< HEAD
  if (!models.coupons.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateCoupon(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.coupons.codeExists(value.code, req.id)) return duplicate(res);
=======
  // Si no existe -> 404
  if (!models.coupons.findById(req.id)) return notFound(res);
  // Validamos el body completo
  const { valid, value, errors } = validateCoupon(req.body);
  if (!valid) return res.status(400).json({ errors });
  // Codigo repetido en OTRO cupon (excluimos este, req.id) -> 409
  if (isDuplicate(value.code, req.id)) return duplicate(res);
  // replace sustituye todos los campos y devuelve el cupon nuevo -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.coupons.replace(req.id, value));
}

function updateCoupon(req, res) {
<<<<<<< HEAD
  if (!models.coupons.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateCoupon(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  if (value.code && models.coupons.codeExists(value.code, req.id)) return duplicate(res);
=======
  // Si no existe -> 404
  if (!models.coupons.findById(req.id)) return notFound(res);
  // { partial: true }: los campos que no llegan no son obligatorios
  const { valid, value, errors } = validateCoupon(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // Solo comprobamos duplicados si se esta cambiando el codigo (value.code existe)
  if (value.code && isDuplicate(value.code, req.id)) return duplicate(res);
  // update cambia solo esos campos y devuelve el cupon actualizado -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.coupons.update(req.id, value));
}

function deleteCoupon(req, res) {
<<<<<<< HEAD
  if (!models.coupons.remove(req.id)) return notFound(res);
=======
  // remove devuelve true si lo borro y false si no existia -> 404
  if (!models.coupons.remove(req.id)) return notFound(res);
  // 204 No Content: todo bien pero no hay nada que devolver, por eso .end() sin JSON
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(204).end();
}

module.exports = { listCoupons, couponStats, getCoupon, createCoupon, replaceCoupon, updateCoupon, deleteCoupon };

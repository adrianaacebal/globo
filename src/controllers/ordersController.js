// =====================================================================================
// CONTROLADOR DE PEDIDOS -> /api/orders (admin only)
// =====================================================================================
// The database already refuses a restaurant_id/rider_id that does not exist (foreign keys),
// but checking first lets us answer a clear 400 next to the right field.
// =====================================================================================
<<<<<<< HEAD
const models = require("../models");
const { validateOrder, validateOrderQuery } = require("../validators/ordersValidator");

function relationErrors(order) {
  const errors = [];
  if (!models.restaurants.findById(order.restaurantId)) {
    errors.push({ field: "restaurantId", message: `There is no restaurant with id ${order.restaurantId}` });
  }
=======
// "models" es la capa de datos: una tabla de SQLite por recurso (pedidos, restaurantes, repartidores...)
// y nos da funciones como all(), findById(), create(), replace(), update() y remove().
// El controlador nunca toca los arrays directamente, siempre pasa por estas funciones.
const models = require("../models");
// Los "validators" comprueban que los datos que llegan son correctos (tipos, longitudes, opciones).
// validateOrder revisa el body de un pedido y validateOrderQuery revisa los filtros de la URL.
const { validateOrder, validateOrderQuery } = require("../validators/ordersValidator");

// Funcion auxiliar con REGLAS DE NEGOCIO (cosas que el validator no puede saber porque
// necesitan mirar otros datos guardados):
// El restaurante y el repartidor tienen que existir. Un pedido para recoger no lleva repartidor.
// Devuelve una lista de errores con el mismo formato que los validators: [{ field, message }].
// Si la lista esta vacia, todo esta bien.
function relationErrors(order) {
  const errors = [];
  // Regla 1: el restaurantId tiene que ser de un restaurante que exista en la base de datos
  if (!models.restaurants.findById(order.restaurantId)) {
    errors.push({ field: "restaurantId", message: `There is no restaurant with id ${order.restaurantId}` });
  }
  // Regla 2: si el pedido trae repartidor (riderId), ese repartidor tiene que existir
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (order.riderId && !models.riders.findById(order.riderId)) {
    errors.push({ field: "riderId", message: `There is no rider with id ${order.riderId}` });
  }
  if (order.type === "pickup" && order.riderId) {
    errors.push({ field: "riderId", message: "A pickup order cannot have a rider" });
  }
  return errors;
}

const notFound = (res) => res.status(404).json({ error: "Order not found" });

function listOrders(req, res) {
  const { valid, value: filters, errors } = validateOrderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Pedimos a la base de datos los pedidos que cumplen los filtros y los mandamos. Sin status -> 200.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.orders.list(filters));
}

function orderStats(req, res) {
  const { valid, value: filters, errors } = validateOrderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.orders.stats(filters));
}

function getOrder(req, res) {
<<<<<<< HEAD
  const order = models.orders.findById(req.id);
=======
  // req.id ya es un numero valido gracias al middleware validateId
  const order = models.orders.findById(req.id);
  // findById devuelve null si no existe -> 404 (con return para terminar aqui)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!order) return notFound(res);
  res.json(order);
}

function createOrder(req, res) {
  const { valid, value, errors } = validateOrder(req.body);
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
<<<<<<< HEAD
  const created = models.orders.create(value);
=======
  // 3) Guardar en la base de datos. Usamos "value" (datos limpios), no req.body, para no guardar
  //    campos extra o sin limpiar. SQLite le asigna un id nuevo.
  const created = models.orders.create(value);
  // 4) Responder 201 (Created). La cabecera Location dice la URL del nuevo pedido,
  //    ej: /api/orders/12 (req.baseUrl es "/api/orders").
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceOrder(req, res) {
<<<<<<< HEAD
  if (!models.orders.findById(req.id)) return notFound(res);
=======
  // Primero comprobamos que el pedido existe; si no, 404
  if (!models.orders.findById(req.id)) return notFound(res);
  // Validamos el body completo (todos los campos obligatorios)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  const { valid, value, errors } = validateOrder(req.body);
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
<<<<<<< HEAD
=======
  // replace sustituye todos los campos (el id se mantiene) y devuelve el pedido nuevo -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.orders.replace(req.id, value));
}

function updateOrder(req, res) {
<<<<<<< HEAD
=======
  // Guardamos el pedido actual porque lo necesitamos para revisar las reglas de negocio
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  const current = models.orders.findById(req.id);
  if (!current) return notFound(res);
  const { valid, value, errors } = validateOrder(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors({ ...current, ...value });
  if (related.length) return res.status(400).json({ errors: related });
<<<<<<< HEAD
=======
  // update cambia solo los campos recibidos y devuelve el pedido completo -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.orders.update(req.id, value));
}

// DELETE -> 204 (its order_items go with it: ON DELETE CASCADE)
function deleteOrder(req, res) {
<<<<<<< HEAD
  if (!models.orders.remove(req.id)) return notFound(res);
=======
  // remove devuelve true si lo ha borrado y false si no existia -> en ese caso 404
  if (!models.orders.remove(req.id)) return notFound(res);
  // .end() termina la respuesta sin mandar nada (por eso no usamos .json)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(204).end();
}

module.exports = { listOrders, orderStats, getOrder, createOrder, replaceOrder, updateOrder, deleteOrder };

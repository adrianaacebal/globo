// =====================================================================================
// CONTROLADOR DE PEDIDOS -> /api/orders (admin only)
// =====================================================================================
// The database already refuses a restaurant_id/rider_id that does not exist (foreign keys),
// but checking first lets us answer a clear 400 next to the right field.
// =====================================================================================
const models = require("../models");
const { validateOrder, validateOrderQuery } = require("../validators/ordersValidator");

function relationErrors(order) {
  const errors = [];
  if (!models.restaurants.findById(order.restaurantId)) {
    errors.push({ field: "restaurantId", message: `There is no restaurant with id ${order.restaurantId}` });
  }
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
  res.json(models.orders.list(filters));
}

function orderStats(req, res) {
  const { valid, value: filters, errors } = validateOrderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.orders.stats(filters));
}

function getOrder(req, res) {
  const order = models.orders.findById(req.id);
  if (!order) return notFound(res);
  res.json(order);
}

function createOrder(req, res) {
  const { valid, value, errors } = validateOrder(req.body);
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
  const created = models.orders.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceOrder(req, res) {
  if (!models.orders.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateOrder(req.body);
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
  res.json(models.orders.replace(req.id, value));
}

function updateOrder(req, res) {
  const current = models.orders.findById(req.id);
  if (!current) return notFound(res);
  const { valid, value, errors } = validateOrder(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors({ ...current, ...value });
  if (related.length) return res.status(400).json({ errors: related });
  res.json(models.orders.update(req.id, value));
}

// DELETE -> 204 (its order_items go with it: ON DELETE CASCADE)
function deleteOrder(req, res) {
  if (!models.orders.remove(req.id)) return notFound(res);
  res.status(204).end();
}

module.exports = { listOrders, orderStats, getOrder, createOrder, replaceOrder, updateOrder, deleteOrder };

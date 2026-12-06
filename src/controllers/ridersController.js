// =====================================================================================
// CONTROLADOR DE REPARTIDORES -> /api/riders (admin only, see routes/riders.js)
// =====================================================================================
const models = require("../models");
const { validateRider, validateRiderQuery } = require("../validators/ridersValidator");

const notFound = (res) => res.status(404).json({ error: "Rider not found" });

function listRiders(req, res) {
  const { valid, value: filters, errors } = validateRiderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.riders.list(filters));
}

function riderStats(req, res) {
  const { valid, value: filters, errors } = validateRiderQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.riders.stats(filters));
}

function getRider(req, res) {
  const rider = models.riders.findById(req.id);
  if (!rider) return notFound(res);
  res.json(rider);
}

function createRider(req, res) {
  const { valid, value, errors } = validateRider(req.body);
  if (!valid) return res.status(400).json({ errors });
  const created = models.riders.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceRider(req, res) {
  if (!models.riders.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRider(req.body);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.riders.replace(req.id, value));
}

function updateRider(req, res) {
  if (!models.riders.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRider(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  res.json(models.riders.update(req.id, value));
}

// DELETE -> 204. Its orders stay without a rider: the database does it (rider_id ON DELETE SET NULL),
// which replaces the loop Practice 1 needed here.
function deleteRider(req, res) {
  if (!models.riders.remove(req.id)) return notFound(res);
  res.status(204).end();
}

module.exports = { listRiders, riderStats, getRider, createRider, replaceRider, updateRider, deleteRider };

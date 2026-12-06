// =====================================================================================
// CONTROLADOR DE MENSAJES DE CONTACTO -> /api/messages
// POST is public (the contact form); reading and managing them is for admins.
// =====================================================================================
const models = require("../models");
const { validateMessage, validateMessageQuery } = require("../validators/messagesValidator");

const notFound = (res) => res.status(404).json({ error: "Message not found" });

function listMessages(req, res) {
  const { valid, value: filters, errors } = validateMessageQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.messages.list(filters));
}

function messageStats(req, res) {
  const { valid, value: filters, errors } = validateMessageQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.messages.stats(filters));
}

function getMessage(req, res) {
  const message = models.messages.findById(req.id);
  if (!message) return notFound(res);
  res.json(message);
}

function createMessage(req, res) {
  const { valid, value, errors } = validateMessage(req.body);
  if (!valid) return res.status(400).json({ errors });
  const created = models.messages.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceMessage(req, res) {
  if (!models.messages.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateMessage(req.body);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.messages.replace(req.id, value));
}

function updateMessage(req, res) {
  if (!models.messages.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateMessage(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  res.json(models.messages.update(req.id, value));
}

function deleteMessage(req, res) {
  if (!models.messages.remove(req.id)) return notFound(res);
  res.status(204).end();
}

module.exports = { listMessages, messageStats, getMessage, createMessage, replaceMessage, updateMessage, deleteMessage };

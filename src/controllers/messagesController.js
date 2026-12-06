// =====================================================================================
// CONTROLADOR DE MENSAJES DE CONTACTO -> /api/messages
// POST is public (the contact form); reading and managing them is for admins.
// =====================================================================================
<<<<<<< HEAD
const models = require("../models");
const { validateMessage, validateMessageQuery } = require("../validators/messagesValidator");

=======
// Logica de /api/messages (formulario de contacto). contact.html crea los nuevos y messages.html los gestiona.
//
// Un CONTROLADOR contiene las funciones que se ejecutan cuando llega una peticion HTTP.
// El router (src/routes/messages.js) une cada ruta con su funcion, por ejemplo:
//   GET /api/messages -> listMessages · POST /api/messages -> createMessage ...
// Aqui esta el CRUD completo: Create (POST), Read (GET), Update (PUT/PATCH) y Delete (DELETE).
//
// Cada funcion recibe:
//   - req: la peticion. req.body (datos JSON enviados), req.query (filtros tras "?" en la URL)
//          y req.id (el numero de /api/messages/5, ya comprobado y convertido a numero por
//          el middleware validateId; si no es un numero valido ya se respondio 400 antes).
//   - res: la respuesta. res.status(codigo).json(datos). Si no se pone status -> 200 OK.
//
// Codigos HTTP usados: 200 OK · 201 Created · 204 No Content · 400 Bad Request · 404 Not Found
// =====================================================================================
// models = capa de datos (SQLite): all, findById, create, replace, update, remove, list y stats.
const models = require("../models");
// Validators: comprueban que los datos del formulario o de la URL son correctos.
// Devuelven siempre { valid, value, errors } (ver src/validators/common.js).
const { validateMessage, validateMessageQuery } = require("../validators/messagesValidator");

// Atajo para responder 404 (no encontrado) siempre igual
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const notFound = (res) => res.status(404).json({ error: "Message not found" });

function listMessages(req, res) {
  const { valid, value: filters, errors } = validateMessageQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // La base de datos los devuelve del mas nuevo al mas antiguo (ORDER BY id DESC). res.json -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.messages.list(filters));
}

function messageStats(req, res) {
  const { valid, value: filters, errors } = validateMessageQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.messages.stats(filters));
}

function getMessage(req, res) {
<<<<<<< HEAD
  const message = models.messages.findById(req.id);
=======
  // req.id lo ha dejado preparado el middleware validateId
  const message = models.messages.findById(req.id);
  // findById devuelve null si no lo encuentra
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!message) return notFound(res);
  res.json(message);
}

function createMessage(req, res) {
  const { valid, value, errors } = validateMessage(req.body);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  const created = models.messages.create(value);
=======
  // 2) Guardar. La fecha de creacion (createdAt) la pone el SERVIDOR con la hora actual,
  //    asi nadie puede inventarsela. SQLite le pone el id.
  const created = models.messages.create({ ...value, createdAt: new Date().toISOString() });
  // 3) Responder 201 Created con la URL del recurso nuevo en la cabecera Location
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceMessage(req, res) {
<<<<<<< HEAD
  if (!models.messages.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateMessage(req.body);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.messages.replace(req.id, value));
=======
  // Necesitamos el actual para no perder su fecha de creacion
  const current = models.messages.findById(req.id);
  if (!current) return notFound(res);
  // Validacion completa (todos los campos obligatorios)
  const { valid, value, errors } = validateMessage(req.body);
  if (!valid) return res.status(400).json({ errors });
  // Sustituimos los datos pero mantenemos el createdAt original -> 200
  res.json(models.messages.replace(req.id, { ...value, createdAt: current.createdAt }));
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
}

function updateMessage(req, res) {
  if (!models.messages.findById(req.id)) return notFound(res);
<<<<<<< HEAD
  const { valid, value, errors } = validateMessage(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
=======
  // partial: true -> los campos que no llegan no son obligatorios
  const { valid, value, errors } = validateMessage(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // update solo cambia los campos recibidos y devuelve el mensaje completo -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.messages.update(req.id, value));
}

function deleteMessage(req, res) {
<<<<<<< HEAD
  if (!models.messages.remove(req.id)) return notFound(res);
=======
  // remove devuelve false si no existia -> 404
  if (!models.messages.remove(req.id)) return notFound(res);
  // 204 No Content: .end() cierra la respuesta sin mandar JSON
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(204).end();
}

module.exports = { listMessages, messageStats, getMessage, createMessage, replaceMessage, updateMessage, deleteMessage };

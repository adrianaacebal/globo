// =====================================================================================
// CONTROLADOR DE RECLAMACIONES -> /api/complaints
// POST is public (the "Report a problem" form); reading and managing them is for admins,
// because they contain people's emails. created_at is set by SQLite (DEFAULT in the table).
// =====================================================================================
<<<<<<< HEAD
const models = require("../models");
const { validateComplaint, validateComplaintQuery } = require("../validators/complaintsValidator");

=======
// Logica de /api/complaints (reclamaciones). complaint.html crea las nuevas y complaints.html las gestiona.
//
// Un CONTROLADOR contiene las funciones que se ejecutan cuando llega una peticion HTTP.
// El router (src/routes/complaints.js) une cada ruta con su funcion, por ejemplo:
//   GET /api/complaints -> listComplaints · POST /api/complaints -> createComplaint ...
// Aqui esta el CRUD completo: Create (POST), Read (GET), Update (PUT/PATCH) y Delete (DELETE).
//
// Cada funcion recibe:
//   - req: la peticion. req.body (datos JSON enviados), req.query (filtros tras "?" en la URL)
//          y req.id (el numero de /api/complaints/5, ya comprobado y convertido a numero por
//          el middleware validateId; si no es un numero valido ya se respondio 400 antes).
//   - res: la respuesta. res.status(codigo).json(datos). Si no se pone status -> 200 OK.
//
// Codigos HTTP usados: 200 OK · 201 Created · 204 No Content · 400 Bad Request · 404 Not Found
// =====================================================================================
// models = capa de datos (SQLite): all, findById, create, replace, update, remove, list y stats.
const models = require("../models");
// Validators: comprueban que los datos del formulario o de la URL son correctos.
// Devuelven siempre { valid, value, errors } (ver src/validators/common.js).
const { validateComplaint, validateComplaintQuery } = require("../validators/complaintsValidator");

// Atajo para responder 404 (no encontrada) siempre igual
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const notFound = (res) => res.status(404).json({ error: "Complaint not found" });

function listComplaints(req, res) {
  const { valid, value: filters, errors } = validateComplaintQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // La base de datos las devuelve de la mas nueva a la mas antigua (ORDER BY id DESC). res.json -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.complaints.list(filters));
}

function complaintStats(req, res) {
  const { valid, value: filters, errors } = validateComplaintQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
=======
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.complaints.stats(filters));
}

function getComplaint(req, res) {
<<<<<<< HEAD
  const complaint = models.complaints.findById(req.id);
=======
  // req.id lo ha dejado preparado el middleware validateId
  const complaint = models.complaints.findById(req.id);
  // findById devuelve null si no la encuentra
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!complaint) return notFound(res);
  res.json(complaint);
}

function createComplaint(req, res) {
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
<<<<<<< HEAD
  const created = models.complaints.create(value);
=======
  // 2) Guardar. La fecha de creacion (createdAt) la pone el SERVIDOR con la hora actual,
  //    no el cliente, para que nadie pueda inventarsela. SQLite le pone el id.
  const created = models.complaints.create({ ...value, createdAt: new Date().toISOString() });
  // 3) Responder 201 Created con la URL del recurso nuevo en la cabecera Location
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT keeps the original created_at (it is read-only in the model)
function replaceComplaint(req, res) {
<<<<<<< HEAD
  if (!models.complaints.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.complaints.replace(req.id, value));
=======
  // Necesitamos la actual para no perder su fecha de creacion
  const current = models.complaints.findById(req.id);
  if (!current) return notFound(res);
  // Validacion completa (todos los campos obligatorios)
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
  // Sustituimos los datos pero mantenemos el createdAt original -> 200
  res.json(models.complaints.replace(req.id, { ...value, createdAt: current.createdAt }));
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
}

function updateComplaint(req, res) {
  if (!models.complaints.findById(req.id)) return notFound(res);
<<<<<<< HEAD
  const { valid, value, errors } = validateComplaint(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
=======
  // partial: true -> los campos que no llegan no son obligatorios
  const { valid, value, errors } = validateComplaint(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // update solo cambia los campos recibidos y devuelve la reclamacion completa -> 200
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.json(models.complaints.update(req.id, value));
}

function deleteComplaint(req, res) {
<<<<<<< HEAD
  if (!models.complaints.remove(req.id)) return notFound(res);
=======
  // remove devuelve false si no existia -> 404
  if (!models.complaints.remove(req.id)) return notFound(res);
  // 204 No Content: .end() cierra la respuesta sin mandar JSON
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  res.status(204).end();
}

module.exports = { listComplaints, complaintStats, getComplaint, createComplaint, replaceComplaint, updateComplaint, deleteComplaint };

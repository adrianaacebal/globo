// Logica de /api/complaints (reclamaciones). complaint.html crea las nuevas y complaints.html las gestiona.
// ============================================================================
// CONTROLADOR DE RECLAMACIONES (/api/complaints)
// ----------------------------------------------------------------------------
// Recurso que maneja: las reclamaciones de los clientes (nombre, email, marca,
// tipo de queja, texto y estado: "open", "resolved"...).
//
// Donde esta este archivo en el recorrido de una peticion:
//   crud.js (navegador, hace fetch) -> app.js -> middleware (express.json, logger,
//   validateId para las rutas con :id) -> routes/complaints.js -> ESTE CONTROLADOR
//   -> validator (complaintsValidator: devuelve { valid, value, errors } y NUNCA toca res)
//   -> el controlador guarda con store.complaints.* y responde con res.status(...).json(...)
//
// Muy importante: el validator solo dice "esto esta bien / esto esta mal".
// El que decide el codigo HTTP y llama a res.status(...) es SIEMPRE el controlador.
//
// Codigos que usa este archivo:
//   200 OK          -> todo bien, devuelve datos (res.json sin status = 200)
//   201 Created     -> se ha creado una reclamacion nueva
//   204 No Content  -> se ha borrado y no hay nada que devolver
//   400 Bad Request -> los datos o los filtros enviados no son validos
//   404 Not Found   -> no existe ninguna reclamacion con ese id
// ============================================================================

// store: almacen de datos; store.complaints es la coleccion de reclamaciones
const store = require("../data/store");
// validateComplaint: revisa el body (crear/editar). validateComplaintQuery: revisa los filtros de la URL
const { validateComplaint, validateComplaintQuery } = require("../validators/complaintsValidator");
// normalize: pasa un texto a minusculas y sin tildes para comparar. countBy: cuenta cuantos hay de cada valor
const { normalize, countBy } = require("../utils");

// ?search=&brand=&type=&status=  (search busca en el nombre, el email y el texto)
// Recibe la lista completa y los filtros ya validados, y devuelve solo las que cumplen TODOS.
// Truco de cada linea: (!filtro || condicion) -> si el filtro no viene, la linea vale true
// (no filtra nada); si viene, se tiene que cumplir la condicion.
function filterComplaints(list, filters) {
  const search = normalize(filters.search);
  return list.filter(
    (c) =>
      (!filters.brand || c.brand === filters.brand) &&
      (!filters.type || c.type === filters.type) &&
      (!filters.status || c.status === filters.status) &&
      // Juntamos nombre + email + texto en un solo string y miramos si contiene lo buscado
      (!search || normalize(c.name + c.email + c.message).includes(search))
  );
}

// Respuesta 404 reutilizable: se usa en todas las funciones que reciben un :id que no existe
const notFound = (res) => res.status(404).json({ error: "Complaint not found" });

// GET /api/complaints -> 200 [ ... ] (la mas nueva primero)
// Lo llama: complaints.html (crud.js) al cargar la tabla o al cambiar los filtros.
// Paso a paso:
//   1) Valida los filtros de la URL (req.query) con el validator.
//   2) Si no son validos -> 400 con la lista de errores.
//   3) Filtra las reclamaciones y las devuelve con 200.
// Codigos: 200 lista (puede ser []) · 400 filtros no validos
function listComplaints(req, res) {
  // Destructuring: el validator devuelve { valid, value, errors }.
  // "value: filters" significa: coge la propiedad value pero llamala filters.
  const { valid, value: filters, errors } = validateComplaintQuery(req.query);
  // El validator NO responde: aqui, en el controlador, es donde se manda el 400
  if (!valid) return res.status(400).json({ errors });
  // .reverse() invierte el orden: las ultimas creadas (al final de la lista) salen primero
  res.json(filterComplaints(store.complaints.all(), filters).reverse());
}

// GET /api/complaints/stats
// Lo llama: complaints.html para mostrar los numeros resumen (acepta los mismos filtros que la lista).
// Paso a paso: valida filtros -> filtra -> cuenta cuantas hay en total y por estado, tipo y marca.
// Codigos: 200 estadisticas · 400 filtros no validos
// (Esta ruta va ANTES que /:id en el router; si no, "stats" se tomaria como un id)
function complaintStats(req, res) {
  const { valid, value: filters, errors } = validateComplaintQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  const list = filterComplaints(store.complaints.all(), filters);
  // countBy(list, "status") -> por ejemplo { open: 3, resolved: 5 }
  res.json({
    total: list.length,
    byStatus: countBy(list, "status"),
    byType: countBy(list, "type"),
    byBrand: countBy(list, "brand"),
  });
}

// GET /api/complaints/:id
// Lo llama: crud.js cuando quiere ver/editar una reclamacion concreta.
// req.id: lo ha puesto el middleware validateId (router.param("id", validateId)). Ya es un
// NUMERO valido; si en la URL venia algo como "abc", validateId ya respondio 400 y no llegamos aqui.
// Codigos: 200 la reclamacion · 404 no existe ese id
function getComplaint(req, res) {
  const complaint = store.complaints.findById(req.id);
  if (!complaint) return notFound(res);
  res.json(complaint);
}

// POST /api/complaints -> 201 + Location (status empieza en "open")
// Lo llama: complaint.html (formulario del cliente) y crud.js.
// Paso a paso:
//   1) Valida el body con validateComplaint -> si esta mal, 400.
//   2) Guarda la reclamacion con store.complaints.create anadiendo la fecha de creacion.
//   3) Responde 201 + cabecera Location + la reclamacion creada (ya con su id).
// Codigos: 201 creada · 400 datos no validos
function createComplaint(req, res) {
  // "value" son los datos YA limpios que devuelve el validator (es lo que se guarda, no req.body)
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
  // { ...value, createdAt } copia todos los campos de value y anade createdAt con la fecha de ahora
  const created = store.complaints.create({ ...value, createdAt: new Date().toISOString() });
  // .location(...) pone la cabecera HTTP "Location" con la URL del recurso nuevo,
  // por ejemplo /api/complaints/7 (req.baseUrl es "/api/complaints").
  // Es la costumbre en REST: al crear algo (201) se dice donde se puede consultar.
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT /api/complaints/:id -> sustituye todos los campos (createdAt se conserva)
// PUT = reemplazar ENTERO: hay que mandar todos los campos obligatorios.
// Paso a paso: comprueba que existe (404) -> valida el body completo (400) -> reemplaza -> 200.
// Codigos: 200 reemplazada · 400 datos no validos · 404 no existe ese id
function replaceComplaint(req, res) {
  // Guardamos la actual para poder conservar su fecha de creacion
  const current = store.complaints.findById(req.id);
  if (!current) return notFound(res);
  const { valid, value, errors } = validateComplaint(req.body);
  if (!valid) return res.status(400).json({ errors });
  // Los datos nuevos + la createdAt de antes (la fecha de creacion no cambia al editar)
  res.json(store.complaints.replace(req.id, { ...value, createdAt: current.createdAt }));
}

// PATCH /api/complaints/:id (p. ej. solo { "status": "resolved" })
// PATCH = cambiar SOLO algunos campos; los que no se mandan se quedan como estaban.
// { partial: true } le dice al validator que no exija los campos obligatorios que no vengan.
// Codigos: 200 actualizada · 400 datos no validos · 404 no existe ese id
function updateComplaint(req, res) {
  if (!store.complaints.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateComplaint(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // store.update mezcla los cambios con lo que ya habia y devuelve la reclamacion actualizada
  res.json(store.complaints.update(req.id, value));
}

// DELETE /api/complaints/:id -> 204
// store.complaints.remove devuelve false si no habia ninguna con ese id -> 404.
// Si se borra -> 204 No Content: todo bien, pero sin cuerpo (por eso .end() y no .json()).
// Codigos: 204 borrada · 404 no existe ese id
function deleteComplaint(req, res) {
  if (!store.complaints.remove(req.id)) return notFound(res);
  res.status(204).end();
}

// Exportamos las funciones para que routes/complaints.js las conecte con cada metodo y URL
module.exports = {
  listComplaints,
  complaintStats,
  getComplaint,
  createComplaint,
  replaceComplaint,
  updateComplaint,
  deleteComplaint,
};

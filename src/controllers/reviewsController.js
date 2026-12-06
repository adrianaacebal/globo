// =====================================================================================
// CONTROLADOR DE OPINIONES (reviews)
// Logica de /api/reviews (opiniones de los clientes sobre un restaurante)
//
// Cada opinion tiene: restaurantId (a que restaurante se refiere), author, rating (1 a 5
// estrellas), comment y verified (true si GLOBO comprobo que el cliente pidio alli).
//
// Que es un controlador: el router (src/routes/reviews.js) solo conecta cada URL con una
// funcion; aqui esta lo que se hace con cada peticion.
//
// Cada funcion recibe:
//   - req (peticion): req.body (datos JSON en POST/PUT/PATCH), req.query (filtros de la URL
//     despues de "?") y req.id (el :id de la URL ya como numero; lo pone el middleware
//     validateId, que responde 400 si el id no es un entero positivo).
//   - res (respuesta): para contestar con un codigo HTTP y un JSON.
//
// Pasos tipicos: validar con reviewsValidator.js -> comprobar la relacion con restaurantes
// (el restaurante tiene que existir, si no -> 400) -> usar el modelo -> responder. Cubre todo el CRUD.
// =====================================================================================
// models: la capa de datos (SQLite, src/models/) (models.reviews y models.restaurants)
const models = require("../models");
// Validators: comprueban el body (validateReview) y los filtros de la query (validateReviewQuery)
const { validateReview, validateReviewQuery } = require("../validators/reviewsValidator");

// REGLA DE NEGOCIO (relacion con otro recurso): la opinion tiene que ser de un restaurante que existe.
// El validator solo comprueba que restaurantId sea un numero; aqui miramos en la base de datos si existe.
// Devuelve [] (lista vacia = sin errores) o una lista con el error, con el mismo formato
// { field, message } que usan los validators. Si hay error, el controlador responde 400.
function relationErrors(review) {
  if (models.restaurants.findById(review.restaurantId)) return [];
  return [{ field: "restaurantId", message: `There is no restaurant with id ${review.restaurantId}` }];
}

// Respuesta 404 Not Found reutilizable: la opinion con ese id no existe
const notFound = (res) => res.status(404).json({ error: "Review not found" });

// Parte B, REGLA DE AUTORIZACION: una opinion solo la puede cambiar o borrar su dueno
// (el usuario que la escribio, review.userId) o un admin. El resto recibe 403 Forbidden.
// req.user lo pone requireAuth (src/middleware/auth.js) a partir del token.
const canChange = (user, review) => user.role === "admin" || review.userId === user.id;
const forbidden = (res) => res.status(403).json({ error: "Only the author of this review can change it" });

// El dueno y el autor salen SIEMPRE del usuario conectado, nunca del body: aunque el
// cliente mande otro "author" u otro "userId", se ignoran.
const authorOf = (user) => user.name.slice(0, 40);

// -------------------------------------------------------------------------------------
// GET /api/reviews -> 200 [ ... ]
// CRUD: Read (lista de opiniones, con filtros opcionales)
// Ejemplo: GET /api/reviews?restaurantId=3&verified=true
// Respuestas:
//   200 OK          -> array JSON con las opiniones que cumplen los filtros (puede ser [])
//   400 Bad Request -> algun filtro no es valido
// -------------------------------------------------------------------------------------
function listReviews(req, res) {
  // Validamos req.query. El validator devuelve { valid, value, errors }:
  //   valid -> true/false, value -> filtros limpios (aqui "filters"), errors -> lista de fallos
  const { valid, value: filters, errors } = validateReviewQuery(req.query);
  // Filtros incorrectos -> 400. "return" corta la funcion para no seguir ni responder dos veces
  if (!valid) return res.status(400).json({ errors });
  // Las opiniones que cumplen los filtros (el WHERE lo hace la base de datos) -> 200 por defecto (res.json sin status)
  res.json(models.reviews.list(filters));
}

// -------------------------------------------------------------------------------------
// GET /api/reviews/stats
// CRUD: Read (estadisticas de las opiniones; acepta los mismos filtros que la lista)
// Ejemplo: GET /api/reviews/stats?restaurantId=3  -> nota media de ese restaurante
// Respuestas:
//   200 OK          -> { total, verified, averageRating, byRating }
//   400 Bad Request -> algun filtro no es valido
// -------------------------------------------------------------------------------------
function reviewStats(req, res) {
  // Validacion de filtros igual que en listReviews
  const { valid, value: filters, errors } = validateReviewQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  // Opiniones que cumplen los filtros
  // Las estadisticas las calcula la base de datos (COUNT, SUM, AVG, GROUP BY) con los mismos filtros.
  res.json(models.reviews.stats(filters));
}

// -------------------------------------------------------------------------------------
// GET /api/reviews/:id   (ejemplo: GET /api/reviews/4)
// CRUD: Read (una opinion concreta)
// Respuestas:
//   200 OK          -> la opinion
//   400 Bad Request -> id no valido (lo responde validateId)
//   404 Not Found   -> no existe una opinion con ese id
// -------------------------------------------------------------------------------------
function getReview(req, res) {
  // findById devuelve la opinion o null si no existe
  const review = models.reviews.findById(req.id);
  // No existe -> 404 y return para parar
  if (!review) return notFound(res);
  // Existe -> 200 con la opinion
  res.json(review);
}

// -------------------------------------------------------------------------------------
// POST /api/reviews -> 201 + Location
// CRUD: Create (publicar una opinion nueva)
// Necesita login (requireAuth): la opinion queda a nombre del usuario conectado.
// Body: { restaurantId, rating, comment, verified } (author y userId salen del token)
// Respuestas:
//   201 Created     -> la opinion creada (con su id y su userId) + cabecera Location
//   400 Bad Request -> datos incorrectos, o el restaurantId no corresponde a ningun restaurante
//   401             -> no hay login
// -------------------------------------------------------------------------------------
function createReview(req, res) {
  // 1) Validamos el formato de req.body (tipos, longitudes, rango de 1 a 5...).
  //    El author se pone con el nombre del usuario conectado (lo que venga en el body se ignora).
  const { valid, value, errors } = validateReview({ ...req.body, author: authorOf(req.user) });
  if (!valid) return res.status(400).json({ errors });
  // 2) Comprobamos la relacion: el restaurante tiene que existir. Si no -> 400
  //    (es 400 y no 404 porque lo que esta mal es un dato que ha enviado el cliente)
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
  // 3) Guardamos en la base de datos, que le asigna un id nuevo
  //    userId = el dueno, el usuario del token
  const created = models.reviews.create({ ...value, userId: req.user.id });
  // 4) 201 Created + cabecera "Location" con la URL de la nueva opinion (p. ej. /api/reviews/8)
  //    y en el cuerpo la opinion creada. req.baseUrl vale "/api/reviews"
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// -------------------------------------------------------------------------------------
// PUT /api/reviews/:id
// CRUD: Update (reemplazo COMPLETO: hay que enviar todos los campos)
// Respuestas:
//   200 OK          -> la opinion actualizada
//   400 Bad Request -> id no valido, datos incorrectos o restaurante inexistente
//   401             -> no hay login
//   403 Forbidden   -> la opinion es de otro usuario (y no eres admin)
//   404 Not Found   -> no existe una opinion con ese id
// -------------------------------------------------------------------------------------
function replaceReview(req, res) {
  // Si la opinion no existe -> 404
  const current = models.reviews.findById(req.id);
  if (!current) return notFound(res);
  // Si no es suya (ni es admin) -> 403
  if (!canChange(req.user, current)) return forbidden(res);
  // Validamos el body completo. El autor no cambia: es el de la opinion
  const { valid, value, errors } = validateReview({ ...req.body, author: current.author });
  if (!valid) return res.status(400).json({ errors });
  // El restaurante indicado tiene que existir -> si no, 400
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
  // replace sustituye todos los campos y devuelve la opinion nueva -> 200
  res.json(models.reviews.replace(req.id, value));
}

// -------------------------------------------------------------------------------------
// PATCH /api/reviews/:id
// CRUD: Update (actualizacion PARCIAL: solo los campos que se quieren cambiar)
// Ejemplo: PATCH /api/reviews/4  con body { "rating": 4 }
// Respuestas:
//   200 OK          -> la opinion con los cambios
//   400 Bad Request -> id no valido, datos incorrectos, body vacio o restaurante inexistente
//   401             -> no hay login
//   403 Forbidden   -> la opinion es de otro usuario (y no eres admin)
//   404 Not Found   -> no existe una opinion con ese id
// -------------------------------------------------------------------------------------
function updateReview(req, res) {
  // Guardamos la opinion actual porque la necesitamos para comprobar la relacion y el dueno
  const current = models.reviews.findById(req.id);
  if (!current) return notFound(res);
  if (!canChange(req.user, current)) return forbidden(res);
  // { partial: true }: los campos que no llegan no son obligatorios.
  // El author no se puede cambiar: lo quitamos de lo que llega.
  const { author: _ignored, ...changes } = req.body;
  const { valid, value, errors } = validateReview(changes, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  // { ...current, ...value } mezcla la opinion actual con los cambios (los cambios ganan),
  // asi tenemos el restaurantId final (el nuevo si se envio, o el que ya tenia) y lo comprobamos
  const related = relationErrors({ ...current, ...value });
  if (related.length) return res.status(400).json({ errors: related });
  // update cambia solo los campos recibidos y devuelve la opinion actualizada -> 200
  res.json(models.reviews.update(req.id, value));
}

// -------------------------------------------------------------------------------------
// DELETE /api/reviews/:id -> 204
// CRUD: Delete (borrar una opinion)
// Respuestas:
//   204 No Content  -> borrada correctamente (sin cuerpo)
//   400 Bad Request -> id no valido
//   401             -> no hay login
//   403 Forbidden   -> la opinion es de otro usuario (y no eres admin)
//   404 Not Found   -> no existe una opinion con ese id
// -------------------------------------------------------------------------------------
function deleteReview(req, res) {
  const current = models.reviews.findById(req.id);
  if (!current) return notFound(res);
  if (!canChange(req.user, current)) return forbidden(res);
  models.reviews.remove(req.id);
  // 204 No Content: todo bien pero no hay nada que devolver, por eso .end() sin JSON
  res.status(204).end();
}

// Exportamos las funciones para que el router (src/routes/reviews.js) las use
module.exports = { listReviews, reviewStats, getReview, createReview, replaceReview, updateReview, deleteReview };

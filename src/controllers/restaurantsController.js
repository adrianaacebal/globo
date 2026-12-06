// =====================================================================================
// CONTROLADOR DE RESTAURANTES -> /api/restaurants (main resource)
// =====================================================================================
// routes -> controllers -> models -> database. The controller validates (validators/),
// asks the model (models/restaurantsModel.js) and picks the HTTP status. It never writes SQL.
// The filters and /stats run in SQL inside the model (WHERE ... LIKE ?, GROUP BY, COUNT).
// Writing (POST/PUT/PATCH/DELETE) is for admins only: see routes/restaurants.js.
// =====================================================================================
const models = require("../models");
const { validateRestaurant, validateRestaurantQuery } = require("../validators/restaurantsValidator");

const notFound = (res) => res.status(404).json({ error: "Restaurant not found" });

// GET /api/restaurants/stats?brand=&area=&type=&delivery=&search=  -> 200 | 400
function restaurantStats(req, res) {
  const { valid, value: filters, errors } = validateRestaurantQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.restaurants.stats(filters));
}

// GET /api/restaurants?brand=&area=&type=&delivery=&search=  -> 200 [ ... ] | 400
function listRestaurants(req, res) {
  const { valid, value: filters, errors } = validateRestaurantQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.restaurants.list(filters));
}

// GET /api/restaurants/:id  -> 200 | 404 (400 from validateId)
function getRestaurant(req, res) {
  const restaurant = models.restaurants.findById(req.id);
  if (!restaurant) return notFound(res);
  res.json(restaurant);
}

// POST /api/restaurants  -> 201 + Location | 400
function createRestaurant(req, res) {
  const { valid, value, errors } = validateRestaurant(req.body);
  if (!valid) return res.status(400).json({ errors });
  const created = models.restaurants.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT /api/restaurants/:id  (every field)  -> 200 | 400 | 404
function replaceRestaurant(req, res) {
  if (!models.restaurants.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRestaurant(req.body);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.restaurants.replace(req.id, value));
}

// PATCH /api/restaurants/:id  (only the fields sent)  -> 200 | 400 | 404
function updateRestaurant(req, res) {
  if (!models.restaurants.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateRestaurant(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  res.json(models.restaurants.update(req.id, value));
}

// DELETE /api/restaurants/:id  -> 204 | 404
// 409 if it still has orders (orders.restaurant_id is ON DELETE RESTRICT): the error
// handler turns the SQLite constraint error into that 409. Its reviews go with it (CASCADE).
function deleteRestaurant(req, res) {
  if (!models.restaurants.remove(req.id)) return notFound(res);
  res.status(204).end();
}

module.exports = { listRestaurants, restaurantStats, getRestaurant, createRestaurant, replaceRestaurant, updateRestaurant, deleteRestaurant };

// =====================================================================================
// CONTROLADOR DE PLATOS -> /api/dishes and GET /api/menu
// =====================================================================================
const models = require("../models");
const { validateDish, validateDishQuery } = require("../validators/dishesValidator");
const { brandKeyFromName } = require("../utils");

const notFound = (res) => res.status(404).json({ error: "Dish not found" });
const duplicate = (res) =>
  res.status(409).json({ errors: [{ field: "name", message: "This brand already has a dish with that name" }] });

// GET /api/dishes?search=&brand=&category=&minPrice=&maxPrice=  -> 200 | 400
function listDishes(req, res) {
  const { valid, value: filters, errors } = validateDishQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.dishes.list(filters));
}

// GET /api/dishes/stats (same filters)  -> 200 { total, averagePrice, minPrice, maxPrice, byBrand, byCategory }
function dishStats(req, res) {
  const { valid, value: filters, errors } = validateDishQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.dishes.stats(filters));
}

// GET /api/dishes/:id  -> 200 | 404
function getDish(req, res) {
  const dish = models.dishes.findById(req.id);
  if (!dish) return notFound(res);
  res.json(dish);
}

// POST /api/dishes  -> 201 | 400 | 409 (the brand already has a dish with that name)
function createDish(req, res) {
  const { valid, value, errors } = validateDish(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.dishes.existsInBrand(value.brand, value.name)) return duplicate(res);
  const created = models.dishes.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT /api/dishes/:id  -> 200 | 400 | 404 | 409
function replaceDish(req, res) {
  if (!models.dishes.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateDish(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.dishes.existsInBrand(value.brand, value.name, req.id)) return duplicate(res);
  res.json(models.dishes.replace(req.id, value));
}

// PATCH /api/dishes/:id  -> 200 | 400 | 404 | 409
function updateDish(req, res) {
  const current = models.dishes.findById(req.id);
  if (!current) return notFound(res);
  const { valid, value, errors } = validateDish(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  const result = { ...current, ...value }; // check the dish as it will end up
  if (models.dishes.existsInBrand(result.brand, result.name, req.id)) return duplicate(res);
  res.json(models.dishes.update(req.id, value));
}

// DELETE /api/dishes/:id  -> 204 | 404  (old orders keep the dish name: order_items.dish_id SET NULL)
function deleteDish(req, res) {
  if (!models.dishes.remove(req.id)) return notFound(res);
  res.status(204).end();
}

// GET /api/menu?restaurant=McDonald's  -> 200 the dishes of that brand | 400 | 404
function getMenu(req, res) {
  const { restaurant } = req.query;
  if (typeof restaurant !== "string" || !restaurant.trim()) {
    return res.status(400).json({ errors: [{ field: "restaurant", message: "restaurant is required" }] });
  }
  const brand = brandKeyFromName(restaurant);
  if (!brand) return res.status(404).json({ error: "Restaurant not found" });
  res.json(models.dishes.listByBrand(brand));
}

module.exports = { listDishes, dishStats, getDish, createDish, replaceDish, updateDish, deleteDish, getMenu };

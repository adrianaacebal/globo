// =====================================================================================
// CONTROLADOR DE OPINIONES -> /api/reviews
// =====================================================================================
// Authorization rules (Part B):
//   - anyone can read reviews;
//   - only a logged-in user can write one (401 otherwise); its owner (user_id) is ALWAYS
//     the logged-in user, never something sent in the body;
//   - only the owner or an admin can edit or delete it (403 otherwise);
//   - only an admin can mark a review as "verified" (a customer's review starts unverified).
// =====================================================================================
const models = require("../models");
const { canEdit } = require("../middleware/auth");
const { validateReview, validateReviewQuery } = require("../validators/reviewsValidator");

function relationErrors(review) {
  if (models.restaurants.findById(review.restaurantId)) return [];
  return [{ field: "restaurantId", message: `There is no restaurant with id ${review.restaurantId}` }];
}

const notFound = (res) => res.status(404).json({ error: "Review not found" });
const forbidden = (res) => res.status(403).json({ error: "You can only change your own reviews" });

// A customer cannot decide that their own review is verified: that is the admin's call.
function withVerifiedRule(value, user, current) {
  if (user.role === "admin" || value.verified === undefined) return value;
  return { ...value, verified: current ? current.verified : false };
}

function listReviews(req, res) {
  const { valid, value: filters, errors } = validateReviewQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.reviews.list(filters));
}

function reviewStats(req, res) {
  const { valid, value: filters, errors } = validateReviewQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.reviews.stats(filters));
}

function getReview(req, res) {
  const review = models.reviews.findById(req.id);
  if (!review) return notFound(res);
  res.json(review);
}

// POST /api/reviews (logged in)  -> 201 | 400 | 401
function createReview(req, res) {
  const { valid, value, errors } = validateReview(req.body);
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
  const data = { ...withVerifiedRule(value, req.user, null), userId: req.user.id };
  const created = models.reviews.create(data);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

// PUT /api/reviews/:id (owner or admin)  -> 200 | 400 | 401 | 403 | 404
function replaceReview(req, res) {
  const current = models.reviews.findById(req.id);
  if (!current) return notFound(res);
  if (!canEdit(req.user, current.userId)) return forbidden(res);
  const { valid, value, errors } = validateReview(req.body);
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors(value);
  if (related.length) return res.status(400).json({ errors: related });
  res.json(models.reviews.replace(req.id, withVerifiedRule(value, req.user, current)));
}

// PATCH /api/reviews/:id (owner or admin)
function updateReview(req, res) {
  const current = models.reviews.findById(req.id);
  if (!current) return notFound(res);
  if (!canEdit(req.user, current.userId)) return forbidden(res);
  const { valid, value, errors } = validateReview(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  const related = relationErrors({ ...current, ...value });
  if (related.length) return res.status(400).json({ errors: related });
  res.json(models.reviews.update(req.id, withVerifiedRule(value, req.user, current)));
}

// DELETE /api/reviews/:id (owner or admin)  -> 204 | 401 | 403 | 404
function deleteReview(req, res) {
  const current = models.reviews.findById(req.id);
  if (!current) return notFound(res);
  if (!canEdit(req.user, current.userId)) return forbidden(res);
  models.reviews.remove(req.id);
  res.status(204).end();
}

module.exports = { listReviews, reviewStats, getReview, createReview, replaceReview, updateReview, deleteReview };

// =====================================================================================
// CONTROLADOR DE CUPONES -> /api/coupons (admin only)
// =====================================================================================
const models = require("../models");
const { validateCoupon, validateCouponQuery } = require("../validators/couponsValidator");

const notFound = (res) => res.status(404).json({ error: "Coupon not found" });
const duplicate = (res) =>
  res.status(409).json({ errors: [{ field: "code", message: "A coupon with that code already exists" }] });

function listCoupons(req, res) {
  const { valid, value: filters, errors } = validateCouponQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.coupons.list(filters));
}

function couponStats(req, res) {
  const { valid, value: filters, errors } = validateCouponQuery(req.query);
  if (!valid) return res.status(400).json({ errors });
  res.json(models.coupons.stats(filters));
}

function getCoupon(req, res) {
  const coupon = models.coupons.findById(req.id);
  if (!coupon) return notFound(res);
  res.json(coupon);
}

function createCoupon(req, res) {
  const { valid, value, errors } = validateCoupon(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.coupons.codeExists(value.code)) return duplicate(res);
  const created = models.coupons.create(value);
  res.status(201).location(`${req.baseUrl}/${created.id}`).json(created);
}

function replaceCoupon(req, res) {
  if (!models.coupons.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateCoupon(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.coupons.codeExists(value.code, req.id)) return duplicate(res);
  res.json(models.coupons.replace(req.id, value));
}

function updateCoupon(req, res) {
  if (!models.coupons.findById(req.id)) return notFound(res);
  const { valid, value, errors } = validateCoupon(req.body, { partial: true });
  if (!valid) return res.status(400).json({ errors });
  if (value.code && models.coupons.codeExists(value.code, req.id)) return duplicate(res);
  res.json(models.coupons.update(req.id, value));
}

function deleteCoupon(req, res) {
  if (!models.coupons.remove(req.id)) return notFound(res);
  res.status(204).end();
}

module.exports = { listCoupons, couponStats, getCoupon, createCoupon, replaceCoupon, updateCoupon, deleteCoupon };

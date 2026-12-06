// =====================================================================================
// pricing.js -> PRICE RULES of the order flow (welcome code and delivery fee).
// =====================================================================================
const crypto = require("crypto");
const models = require("./models");

const DISCOUNT_PERCENT = 10; // % off with the welcome code a new customer gets
const SHORT_TRIP_MAX_MINUTES = 15;
const SHORT_TRIP_FEE_PERCENT = 5; // ride of 15 min or less
const LONG_TRIP_FEE_PERCENT = 7; // longer ride (or unknown)

// Delivery fee as a % of the subtotal (pickup orders pay none).
function deliveryFeePercent(type, travelMinutes) {
  if (type !== "delivery") return 0;
  const mins = Number(travelMinutes);
  if (Number.isFinite(mins) && mins <= SHORT_TRIP_MAX_MINUTES) return SHORT_TRIP_FEE_PERCENT;
  return LONG_TRIP_FEE_PERCENT;
}

// New welcome code, e.g. "GLOBO-3FA91C", that no other user has.
function newDiscountCode() {
  let code;
  do {
    code = "GLOBO-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  } while (models.users.discountCodeExists(code));
  return code;
}

// Is this the user's own welcome code, still unused?
function isValidCode(code, user) {
  const clean = String(code || "").trim().toUpperCase();
  return Boolean(user && clean && user.discountCode === clean && !user.discountUsed);
}

module.exports = { DISCOUNT_PERCENT, deliveryFeePercent, newDiscountCode, isValidCode };

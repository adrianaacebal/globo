// =====================================================================================
// CONTROLADOR DEL FLUJO DE PEDIDO DE LA WEB -> /api/checkout/...
// =====================================================================================
//   POST /api/checkout/validate  (logged in)  restaurant + area exist?           -> 200 | 400 | 404
//   POST /api/checkout/total     (optional)   price breakdown computed by server -> 200 | 400 | 404
//   POST /api/checkout           (logged in)  place the order (asks the password) -> 201 | 400 | 404
//   GET  /api/checkout/orders    (logged in)  my order history                    -> 200
// The customer and the owner of the order come from the token (req.user), never from the body.
// =====================================================================================
const bcrypt = require("bcrypt");
const models = require("../models");
const { ORDER_TYPES, PAYMENT_METHODS } = require("../constants");
const { normalize, pickOption, brandKeyFromName, round2 } = require("../utils");
const { DISCOUNT_PERCENT, deliveryFeePercent, isValidCode } = require("../pricing");

const fieldErrors = (res, errors) => res.status(400).json({ errors });

// Finds the local of a brand in an area, or explains what is wrong ({ status, errors | error }).
function findLocal(restaurant, location) {
  const brand = brandKeyFromName(restaurant);
  const locals = brand ? models.restaurants.list({ brand }) : [];
  if (locals.length === 0) return { status: 404, error: "Restaurant not found" };
  const local = locals.find((r) => normalize(r.area) === normalize(location));
  if (!local) {
    const areas = [...new Set(locals.map((r) => r.area))];
    return {
      status: 400,
      errors: [{ field: "location", message: `${restaurant} has no restaurant in ${location}. Available areas: ${areas.join(", ")}` }],
    };
  }
  return { local, brand };
}

// POST /api/checkout/validate  { restaurant, location, type }
function validateOrderStart(req, res) {
  const { restaurant, location } = req.body;
  const type = pickOption(ORDER_TYPES, req.body.type);
  const errors = [];
  if (!restaurant) errors.push({ field: "restaurant", message: "Restaurant is required" });
  if (!location) errors.push({ field: "location", message: "Location is required" });
  if (!type) errors.push({ field: "type", message: `type must be one of: ${ORDER_TYPES.join(", ")}` });
  if (errors.length) return fieldErrors(res, errors);

  const found = findLocal(restaurant, location);
  if (found.error) return res.status(found.status).json({ error: found.error });
  if (found.errors) return fieldErrors(res, found.errors);
  if (type === "delivery" && !found.local.delivery) {
    return fieldErrors(res, [{ field: "type", message: `${found.local.name} does not deliver: choose pick up` }]);
  }
  res.json({ order: { name: req.user.name, email: req.user.email, type, restaurant: found.local.name, area: found.local.area } });
}

// Price of an order, computed only from data in the database (the client's prices are never trusted).
function computePrice({ restaurant, items, type, travelMinutes, discountCode }, user) {
  const brand = brandKeyFromName(restaurant);
  if (!brand) return { status: 404, error: "Restaurant not found" };
  if (!Array.isArray(items) || items.length === 0) return { status: 400, error: "Choose at least one dish" };

  const menu = models.dishes.listByBrand(brand);
  let subtotal = 0;
  const lines = [];
  for (const item of items) {
    const dish = menu.find((d) => d.name === item?.dish);
    if (!dish) return { status: 404, error: `Dish not found: ${item?.dish}` };
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return { status: 400, error: "Quantity must be a whole number from 1 to 50" };
    }
    subtotal += dish.price * quantity;
    lines.push({ dishId: dish.id, dish: dish.name, unitPrice: dish.price, quantity });
  }

  const feePercent = deliveryFeePercent(type, travelMinutes);
  const deliveryFee = (subtotal * feePercent) / 100;
  let discount = 0;
  let discountError;
  let usedWelcomeCode = false;
  if (discountCode) {
    const code = String(discountCode).trim().toUpperCase();
    const coupon = models.coupons.findUsable(code, type);
    if (coupon) {
      discount = ((subtotal + deliveryFee) * coupon.percent) / 100;
    } else if (isValidCode(code, user)) {
      discount = ((subtotal + deliveryFee) * DISCOUNT_PERCENT) / 100;
      usedWelcomeCode = true;
    } else {
      discountError = "This discount code is not valid or has already been used";
    }
  }
  return {
    subtotal: round2(subtotal),
    discount: round2(discount),
    deliveryFee: round2(deliveryFee),
    deliveryFeePercent: feePercent,
    total: round2(subtotal + deliveryFee - discount),
    discountError,
    usedWelcomeCode,
    lines,
  };
}

// POST /api/checkout/total  { restaurant, items, type, travelMinutes, discountCode }
function calculateTotal(req, res) {
  const price = computePrice(req.body, req.user);
  if (price.error) return res.status(price.status).json({ error: price.error });
  const { usedWelcomeCode, lines, ...breakdown } = price;
  res.json(breakdown);
}

// POST /api/checkout  { password, restaurant, location, type, items, discountCode, payment, travelMinutes }
// The password is asked again to confirm a payment: it is compared with the bcrypt hash.
async function placeOrder(req, res) {
  const user = req.user;
  const { password, restaurant, location, discountCode } = req.body;
  const type = pickOption(ORDER_TYPES, req.body.type);
  const payment = pickOption(PAYMENT_METHODS, req.body.payment);

  const errors = [];
  if (!type) errors.push({ field: "type", message: `type must be one of: ${ORDER_TYPES.join(", ")}` });
  if (!payment) errors.push({ field: "payment", message: `payment must be one of: ${PAYMENT_METHODS.join(", ")}` });
  if (typeof password !== "string" || !password) errors.push({ field: "password", message: "Write your password to confirm" });
  if (errors.length) return fieldErrors(res, errors);
  if (!(await bcrypt.compare(password, user.passwordHash))) {
    return fieldErrors(res, [{ field: "password", message: "Incorrect password" }]);
  }

  const found = findLocal(restaurant, location);
  if (found.error) return res.status(found.status).json({ error: found.error });
  if (found.errors) return fieldErrors(res, found.errors);

  const price = computePrice({ ...req.body, type }, user);
  if (price.error) return res.status(price.status).json({ error: price.error });
  if (price.discountError) return fieldErrors(res, [{ field: "discountCode", message: price.discountError }]);

  const order = models.orders.placeFromWeb(
    {
      customer: user.name,
      userId: user.id,
      restaurantId: found.local.id,
      type,
      location: found.local.area,
      payment,
      paid: payment === "card",
      subtotal: price.subtotal,
      discount: price.discount,
      deliveryFee: price.deliveryFee,
      deliveryFeePercent: price.deliveryFeePercent,
      total: price.total,
    },
    price.lines
  );
  if (price.usedWelcomeCode) models.users.markDiscountUsed(user.id);
  res.status(201).json({ message: "Order placed", order, discountCode: discountCode || null });
}

// GET /api/checkout/orders -> my orders, newest first
function listMyOrders(req, res) {
  res.json(models.orders.listByUser(req.user.id));
}

module.exports = { validateOrderStart, calculateTotal, placeOrder, listMyOrders };

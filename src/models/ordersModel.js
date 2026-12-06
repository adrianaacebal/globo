<<<<<<< HEAD
// ordersModel.js -> the only code that runs SQL on orders and order_items.
const { toInt, likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function ordersModel(db) {
  const crud = createCrud(db, "orders", {
    customer: { col: "customer" },
    restaurantId: { col: "restaurant_id" },
    riderId: { col: "rider_id" },
    type: { col: "type" },
    status: { col: "status" },
    total: { col: "total" },
    paid: { col: "paid", bool: true },
    // Set by the web order flow; the admin page can see them but PUT/PATCH never change them.
    userId: { col: "user_id", readOnly: true },
    createdAt: { col: "created_at", readOnly: true },
  });

  function filtersToWhere(f) {
    return buildWhere([
      ["type = ?", f.type],
      ["status = ?", f.status],
      ["paid = ?", toInt(f.paid)],
      ["unaccent(customer) LIKE ?", likeNormalized(f.search)],
    ]);
  }

  // A web order as the user's history shows it (with its dishes).
  function toHistory(row, items) {
    return {
      id: row.id,
      date: row.created_at,
      restaurant: row.restaurant_name,
      location: row.location,
      type: row.type,
      payment: row.payment,
      status: row.status,
      items: items.map((i) => ({ dish: i.dish_name, quantity: i.quantity, unitPrice: i.unit_price })),
      subtotal: row.subtotal,
      discount: row.discount,
      deliveryFee: row.delivery_fee,
      deliveryFeePercent: row.delivery_fee_percent,
      total: row.total,
    };
  }

  return {
    ...crud,

    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM orders ${where} ORDER BY id`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const row = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(paid), 0) AS paid,
                  ROUND(COALESCE(SUM(total), 0), 2) AS revenue,
                  ROUND(AVG(total), 2) AS averageTotal
           FROM orders ${where}`
        )
        .get(...params);
      return {
        total: row.total,
        paid: row.paid,
        revenue: row.revenue,
        averageTotal: row.averageTotal ?? 0,
        byStatus: countBy(db, "orders", "status", where, params),
        byType: countBy(db, "orders", "type", where, params),
      };
    },

    // Saves an order placed from the web: the order row and one order_items row per dish,
    // all in ONE transaction (either everything is saved or nothing is).
    placeFromWeb(order, items) {
      const insertOrder = db.prepare(
        `INSERT INTO orders (customer, restaurant_id, rider_id, type, status, total, paid, user_id,
                             location, payment, subtotal, discount, delivery_fee, delivery_fee_percent, created_at)
         VALUES (?, ?, NULL, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const insertItem = db.prepare(
        "INSERT INTO order_items (order_id, dish_id, dish_name, unit_price, quantity) VALUES (?, ?, ?, ?, ?)"
      );
      const id = db.transaction(() => {
        const { lastInsertRowid } = insertOrder.run(
          order.customer,
          order.restaurantId,
          order.type,
          order.total,
          toInt(order.paid),
          order.userId,
          order.location,
          order.payment,
          order.subtotal,
          order.discount,
          order.deliveryFee,
          order.deliveryFeePercent,
          new Date().toISOString()
        );
        for (const item of items) {
          insertItem.run(lastInsertRowid, item.dishId, item.dish, item.unitPrice, item.quantity);
        }
        return lastInsertRowid;
      })();
      return this.findHistoryEntry(id);
    },

    // One web order with its dishes, or null.
    findHistoryEntry(id) {
      const row = db
        .prepare(
          `SELECT o.*, r.name AS restaurant_name
           FROM orders o JOIN restaurants r ON r.id = o.restaurant_id
           WHERE o.id = ?`
        )
        .get(id);
      if (!row) return null;
      const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(id);
      return toHistory(row, items);
    },

    // GET /api/checkout/orders -> the orders of one user, newest first, each with its dishes.
    listByUser(userId) {
      const rows = db
        .prepare(
          `SELECT o.*, r.name AS restaurant_name
           FROM orders o JOIN restaurants r ON r.id = o.restaurant_id
           WHERE o.user_id = ?
           ORDER BY o.created_at DESC, o.id DESC`
        )
        .all(userId);
      const itemsOf = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id");
      return rows.map((row) => toHistory(row, itemsOf.all(row.id)));
    },
=======
// ordersModel.js  ->  the SQL of the orders table (the admin side of the orders).
const { crud, where, countGroups, searchParam } = require("./sql");

const FIELDS = {
  customer: "customer",
  restaurantId: "restaurant_id",
  riderId: "rider_id",
  type: "type",
  status: "status",
  total: "total",
  paid: "paid",
};

module.exports = function ordersModel(db) {
  const base = crud(db, "orders", FIELDS, ["paid"]);

  const filter = (f) =>
    where([
      ...(f.type ? [["type = ?", f.type]] : []),
      ...(f.status ? [["status = ?", f.status]] : []),
      ...(f.paid !== undefined ? [["paid = ?", f.paid]] : []),
      ...(f.search ? [["normalize(customer) LIKE ?", searchParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/orders?type=&status=&paid=&search=
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id`).all(...w.params).map(base.fromRow);
    },

    // GET /api/orders/stats: revenue with SUM, average with AVG.
    stats(filters) {
      const w = filter(filters);
      const totals = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(paid), 0) AS paid,
                  COALESCE(ROUND(SUM(total), 2), 0) AS revenue,
                  COALESCE(ROUND(AVG(total), 2), 0) AS averageTotal
           FROM orders${w.sql}`
        )
        .get(...w.params);
      return {
        ...totals,
        byStatus: countGroups(db, "orders", "status", w),
        byType: countGroups(db, "orders", "type", w),
      };
    },
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  };
};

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
  };
};

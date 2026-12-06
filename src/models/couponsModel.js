// couponsModel.js  ->  the SQL of the coupons table.
const { crud, where, countGroups } = require("./sql");

const FIELDS = { code: "code", percent: "percent", active: "active", orderType: "order_type" };

// The codes are stored in capitals; search is a piece of a code. In LIKE, % and _ are
// wildcards, so the ones the user types are escaped with \ (ESCAPE '\').
const codeParam = (text) => `%${String(text).toUpperCase().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

module.exports = function couponsModel(db) {
  const base = crud(db, "coupons", FIELDS, ["active"]);

  const filter = (f) =>
    where([
      ...(f.active !== undefined ? [["active = ?", f.active]] : []),
      ...(f.orderType ? [["order_type = ?", f.orderType]] : []),
      ...(f.search ? [["code LIKE ? ESCAPE '\\'", codeParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/coupons?active=&orderType=&search=
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id`).all(...w.params).map(base.fromRow);
    },

    // GET /api/coupons/stats
    stats(filters) {
      const w = filter(filters);
      const totals = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(active), 0) AS active,
                  COALESCE(ROUND(AVG(percent), 2), 0) AS averagePercent
           FROM coupons${w.sql}`
        )
        .get(...w.params);
      return { ...totals, byOrderType: countGroups(db, "coupons", "order_type", w) };
    },

    // The coupon with that code, or null. exceptId: the coupon being edited.
    findByCode(code, exceptId = 0) {
      return base.fromRow(db.prepare(`${base.select} WHERE code = ? AND id <> ?`).get(code, exceptId));
    },

    // An active coupon with that code that can be used for this type of order, or null.
    findUsable(code, orderType) {
      return base.fromRow(
        db
          .prepare(`${base.select} WHERE code = ? AND active = 1 AND (order_type = 'all' OR order_type = ?)`)
          .get(code, orderType)
      );
    },
  };
};

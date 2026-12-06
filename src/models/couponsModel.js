// couponsModel.js -> the only code that runs SQL on the coupons table.
const { toInt, likeContains, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function couponsModel(db) {
  const crud = createCrud(db, "coupons", {
    code: { col: "code" },
    percent: { col: "percent" },
    active: { col: "active", bool: true },
    orderType: { col: "order_type" },
  });

  // Codes are stored in upper case, so the search text is upper-cased too.
  function filtersToWhere(f) {
    return buildWhere([
      ["active = ?", toInt(f.active)],
      ["order_type = ?", f.orderType],
      ["code LIKE ? ESCAPE '\\'", likeContains(f.search && f.search.toUpperCase())],
    ]);
  }

  return {
    ...crud,

    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM coupons ${where} ORDER BY id`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const row = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(active), 0) AS active,
                  ROUND(AVG(percent), 2) AS averagePercent
           FROM coupons ${where}`
        )
        .get(...params);
      return {
        total: row.total,
        active: row.active,
        averagePercent: row.averagePercent ?? 0,
        byOrderType: countBy(db, "coupons", "order_type", where, params),
      };
    },

    // 409 rule: is that code already used by another coupon?
    codeExists(code, exceptId = 0) {
      return Boolean(db.prepare("SELECT 1 FROM coupons WHERE code = ? AND id <> ?").get(code, exceptId));
    },

    // An active coupon valid for this kind of order (used when computing a price), or null.
    findUsable(code, orderType) {
      const row = db
        .prepare("SELECT * FROM coupons WHERE code = ? AND active = 1 AND order_type IN ('all', ?)")
        .get(code, orderType ?? "");
      return crud.toApi(row);
    },
  };
};

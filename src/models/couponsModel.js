<<<<<<< HEAD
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
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    },
  };
};

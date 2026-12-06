<<<<<<< HEAD
// dishesModel.js -> the only code that runs SQL on the dishes table.
const { likeNormalized, buildWhere, createCrud } = require("./helpers");

module.exports = function dishesModel(db) {
  const crud = createCrud(db, "dishes", {
    name: { col: "name" },
    brand: { col: "brand" },
    category: { col: "category" },
    price: { col: "price" },
  });

  // ?search=&brand=&category=&minPrice=&maxPrice=
  function filtersToWhere(f) {
    return buildWhere([
      ["brand = ?", f.brand],
      ["category = ?", f.category],
      ["price >= ?", f.minPrice],
      ["price <= ?", f.maxPrice],
      ["unaccent(name) LIKE ?", likeNormalized(f.search)],
    ]);
  }

  // { burgerking: { count: 6, averagePrice: 4.07 }, ... } with one GROUP BY query
  function groupSummary(column, where, params) {
    const rows = db
      .prepare(
        `SELECT ${column} AS k, COUNT(*) AS count, ROUND(AVG(price), 2) AS averagePrice
         FROM dishes ${where} GROUP BY ${column} ORDER BY ${column}`
      )
      .all(...params);
    return Object.fromEntries(rows.map(({ k, ...summary }) => [k, summary]));
  }

  return {
    ...crud,

    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM dishes ${where} ORDER BY brand, id`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const row = db
        .prepare(
          `SELECT COUNT(*) AS total, ROUND(AVG(price), 2) AS averagePrice,
                  MIN(price) AS minPrice, MAX(price) AS maxPrice
           FROM dishes ${where}`
        )
        .get(...params);
      return {
        total: row.total,
        averagePrice: row.averagePrice ?? 0,
        minPrice: row.minPrice, // null when no dish matches
        maxPrice: row.maxPrice,
        byBrand: groupSummary("brand", where, params),
        byCategory: groupSummary("category", where, params),
      };
    },

    // The menu of one brand (GET /api/menu and the order flow)
    listByBrand(brand) {
      return db.prepare("SELECT * FROM dishes WHERE brand = ? ORDER BY id").all(brand).map(crud.toApi);
    },

    // 409 rule: does this brand already have a dish with that name (ignoring case/accents)?
    // exceptId leaves out the dish being edited, so it does not clash with itself.
    existsInBrand(brand, name, exceptId = 0) {
      return Boolean(
        db
          .prepare("SELECT 1 FROM dishes WHERE brand = ? AND unaccent(name) = unaccent(?) AND id <> ?")
          .get(brand, name, exceptId)
=======
// dishesModel.js  ->  the SQL of the dishes table.
const { crud, where, searchParam } = require("./sql");
const { normalize } = require("../utils");

const FIELDS = { name: "name", brand: "brand", category: "category", price: "price" };

module.exports = function dishesModel(db) {
  const base = crud(db, "dishes", FIELDS);

  const filter = (f) =>
    where([
      ...(f.brand ? [["brand = ?", f.brand]] : []),
      ...(f.category ? [["category = ?", f.category]] : []),
      ...(f.minPrice !== undefined ? [["price >= ?", f.minPrice]] : []),
      ...(f.maxPrice !== undefined ? [["price <= ?", f.maxPrice]] : []),
      ...(f.search ? [["normalize(name) LIKE ?", searchParam(f.search)]] : []),
    ]);

  // { burgerking: { count, averagePrice }, ... } for one column.
  function priceGroups(column, w) {
    const rows = db
      .prepare(
        `SELECT ${column} AS value, COUNT(*) AS count, ROUND(AVG(price), 2) AS averagePrice
         FROM dishes${w.sql} GROUP BY ${column} ORDER BY MIN(id)`
      )
      .all(...w.params);
    return Object.fromEntries(rows.map(({ value, count, averagePrice }) => [value, { count, averagePrice }]));
  }

  return {
    ...base,

    // GET /api/dishes?brand=&category=&minPrice=&maxPrice=&search=
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id`).all(...w.params);
    },

    // GET /api/dishes/stats: COUNT, AVG, MIN and MAX of the price, by brand and by category.
    stats(filters) {
      const w = filter(filters);
      const totals = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(ROUND(AVG(price), 2), 0) AS averagePrice,
                  MIN(price) AS minPrice, MAX(price) AS maxPrice
           FROM dishes${w.sql}`
        )
        .get(...w.params);
      return { ...totals, byBrand: priceGroups("brand", w), byCategory: priceGroups("category", w) };
    },

    // The menu of a brand (GET /menu and the price of an order).
    listByBrand(brand) {
      return db.prepare(`${base.select} WHERE brand = ? ORDER BY id`).all(brand);
    },

    // Another dish of the same brand with the same name ("Big Mac" = "big mac"), or null.
    // exceptId: the dish being edited, which may keep its own name.
    findDuplicate({ brand, name }, exceptId = 0) {
      return (
        db.prepare(`${base.select} WHERE brand = ? AND normalize(name) = ? AND id <> ?`).get(brand, normalize(name), exceptId) ??
        null
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      );
    },
  };
};

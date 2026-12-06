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
      );
    },
  };
};

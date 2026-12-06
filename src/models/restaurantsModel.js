// restaurantsModel.js  ->  the SQL of the restaurants table (main resource).
const { crud, where, countGroups, searchParam } = require("./sql");
const { normalize } = require("../utils");

const FIELDS = { name: "name", brand: "brand", area: "area", type: "type", delivery: "delivery", lat: "lat", lon: "lon" };

module.exports = function restaurantsModel(db) {
  const base = crud(db, "restaurants", FIELDS, ["delivery"]);

  // The filters of GET /api/restaurants and /stats, as a WHERE.
  const filter = (f) =>
    where([
      ...(f.brand ? [["brand = ?", f.brand]] : []),
      ...(f.area ? [["area = ?", f.area]] : []),
      ...(f.type ? [["type = ?", f.type]] : []),
      ...(f.delivery !== undefined ? [["delivery = ?", f.delivery]] : []),
      ...(f.search ? [["normalize(name) LIKE ?", searchParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/restaurants?brand=&area=&type=&delivery=&search=
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id`).all(...w.params).map(base.fromRow);
    },

    // GET /api/restaurants/stats (same filters): counts with COUNT, SUM and GROUP BY.
    stats(filters) {
      const w = filter(filters);
      const totals = db
        .prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(delivery), 0) AS withDelivery FROM restaurants${w.sql}`)
        .get(...w.params);
      return {
        ...totals,
        byBrand: countGroups(db, "restaurants", "brand", w),
        byArea: countGroups(db, "restaurants", "area", w),
        byType: countGroups(db, "restaurants", "type", w),
      };
    },

    // Every local of a brand (checkout: which areas a brand delivers to).
    listByBrand(brand) {
      return db.prepare(`${base.select} WHERE brand = ? ORDER BY id`).all(brand).map(base.fromRow);
    },

    // The local of a brand in an area, ignoring case and accents ("chamberi" = "Chamberí").
    findByBrandAndArea(brand, area) {
      return base.fromRow(
        db.prepare(`${base.select} WHERE brand = ? AND normalize(area) = ? ORDER BY id`).get(brand, normalize(area))
      );
    },
  };
};

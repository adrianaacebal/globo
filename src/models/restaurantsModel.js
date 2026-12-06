<<<<<<< HEAD
// restaurantsModel.js -> the only code that runs SQL on the restaurants table.
const { toInt, likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function restaurantsModel(db) {
  const crud = createCrud(db, "restaurants", {
    name: { col: "name" },
    brand: { col: "brand" },
    area: { col: "area" },
    type: { col: "type" },
    delivery: { col: "delivery", bool: true },
    lat: { col: "lat" },
    lon: { col: "lon" },
  });

  // ?search=&brand=&area=&type=&delivery= -> WHERE ... (search looks in the name and the area,
  // ignoring case and accents: "chamberi" finds "Chamberí").
  function filtersToWhere(f) {
    const search = likeNormalized(f.search);
    return buildWhere([
      ["brand = ?", f.brand],
      ["area = ?", f.area],
      ["type = ?", f.type],
      ["delivery = ?", toInt(f.delivery)],
      ["(unaccent(name) LIKE ? OR unaccent(area) LIKE ?)", search && [search, search]],
    ]);
  }

  return {
    ...crud,

    // GET /api/restaurants -> the restaurants that match every filter sent
    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM restaurants ${where} ORDER BY id`).all(...params).map(crud.toApi);
    },

    // GET /api/restaurants/stats -> counts computed by SQL (COUNT, SUM, GROUP BY)
    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const { total, withDelivery } = db
        .prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(delivery), 0) AS withDelivery FROM restaurants ${where}`)
        .get(...params);
      return {
        total,
        withDelivery,
        pickupOnly: total - withDelivery,
        byBrand: countBy(db, "restaurants", "brand", where, params),
        byArea: countBy(db, "restaurants", "area", where, params),
        byType: countBy(db, "restaurants", "type", where, params),
      };
    },
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  };
};

<<<<<<< HEAD
// ridersModel.js -> the only code that runs SQL on the riders table.
const { toInt, likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function ridersModel(db) {
  const crud = createCrud(db, "riders", {
    name: { col: "name" },
    vehicle: { col: "vehicle" },
    area: { col: "area" },
    available: { col: "available", bool: true },
    rating: { col: "rating" },
  });

  function filtersToWhere(f) {
    return buildWhere([
      ["vehicle = ?", f.vehicle],
      ["area = ?", f.area],
      ["available = ?", toInt(f.available)],
      ["unaccent(name) LIKE ?", likeNormalized(f.search)],
    ]);
  }

  return {
    ...crud,

    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM riders ${where} ORDER BY id`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const row = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(available), 0) AS available,
                  ROUND(AVG(rating), 2) AS averageRating
           FROM riders ${where}`
        )
        .get(...params);
      return {
        total: row.total,
        available: row.available,
        averageRating: row.averageRating ?? 0,
        byVehicle: countBy(db, "riders", "vehicle", where, params),
      };
=======
// ridersModel.js  ->  the SQL of the riders table.
const { crud, where, countGroups, searchParam } = require("./sql");

const FIELDS = { name: "name", vehicle: "vehicle", area: "area", available: "available", rating: "rating" };

module.exports = function ridersModel(db) {
  const base = crud(db, "riders", FIELDS, ["available"]);

  const filter = (f) =>
    where([
      ...(f.vehicle ? [["vehicle = ?", f.vehicle]] : []),
      ...(f.area ? [["area = ?", f.area]] : []),
      ...(f.available !== undefined ? [["available = ?", f.available]] : []),
      ...(f.search ? [["normalize(name) LIKE ?", searchParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/riders?vehicle=&area=&available=&search=
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id`).all(...w.params).map(base.fromRow);
    },

    // GET /api/riders/stats
    stats(filters) {
      const w = filter(filters);
      const totals = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(available), 0) AS available,
                  COALESCE(ROUND(AVG(rating), 2), 0) AS averageRating
           FROM riders${w.sql}`
        )
        .get(...w.params);
      return { ...totals, byVehicle: countGroups(db, "riders", "vehicle", w) };
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    },
  };
};

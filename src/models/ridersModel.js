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
    },
  };
};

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
    },
  };
};

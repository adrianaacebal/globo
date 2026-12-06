// complaintsModel.js  ->  the SQL of the complaints table.
const { crud, where, countGroups, searchParam } = require("./sql");

const FIELDS = {
  name: "name",
  email: "email",
  brand: "brand",
  type: "type",
  date: "date",
  message: "message",
  status: "status",
  createdAt: "created_at",
};

module.exports = function complaintsModel(db) {
  const base = crud(db, "complaints", FIELDS);

  const filter = (f) =>
    where([
      ...(f.brand ? [["brand = ?", f.brand]] : []),
      ...(f.type ? [["type = ?", f.type]] : []),
      ...(f.status ? [["status = ?", f.status]] : []),
      ...(f.search ? [["normalize(name || email || message) LIKE ?", searchParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/complaints?brand=&type=&status=&search=  (newest first)
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id DESC`).all(...w.params);
    },

    // GET /api/complaints/stats
    stats(filters) {
      const w = filter(filters);
      const { total } = db.prepare(`SELECT COUNT(*) AS total FROM complaints${w.sql}`).get(...w.params);
      return {
        total,
        byStatus: countGroups(db, "complaints", "status", w),
        byType: countGroups(db, "complaints", "type", w),
        byBrand: countGroups(db, "complaints", "brand", w),
      };
    },
  };
};

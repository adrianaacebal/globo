<<<<<<< HEAD
// complaintsModel.js -> the only code that runs SQL on the complaints table.
const { likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function complaintsModel(db) {
  const crud = createCrud(db, "complaints", {
    name: { col: "name" },
    email: { col: "email" },
    brand: { col: "brand" },
    type: { col: "type" },
    date: { col: "date" },
    message: { col: "message" },
    status: { col: "status" },
    createdAt: { col: "created_at", readOnly: true }, // DEFAULT in the table: SQLite sets it
  });

  function filtersToWhere(f) {
    return buildWhere([
      ["brand = ?", f.brand],
      ["type = ?", f.type],
      ["status = ?", f.status],
      ["unaccent(name || ' ' || email || ' ' || message) LIKE ?", likeNormalized(f.search)],
    ]);
  }

  return {
    ...crud,

    // Newest first, like in Practice 1
    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM complaints ${where} ORDER BY id DESC`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const { total } = db.prepare(`SELECT COUNT(*) AS total FROM complaints ${where}`).get(...params);
      return {
        total,
        byStatus: countBy(db, "complaints", "status", where, params),
        byType: countBy(db, "complaints", "type", where, params),
        byBrand: countBy(db, "complaints", "brand", where, params),
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      };
    },
  };
};

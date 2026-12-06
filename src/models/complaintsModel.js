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
      };
    },
  };
};

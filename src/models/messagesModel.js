// messagesModel.js -> the only code that runs SQL on the messages table.
const { likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function messagesModel(db) {
  const crud = createCrud(db, "messages", {
    name: { col: "name" },
    email: { col: "email" },
    subject: { col: "subject" },
    message: { col: "message" },
    status: { col: "status" },
    createdAt: { col: "created_at", readOnly: true },
  });

  function filtersToWhere(f) {
    return buildWhere([
      ["subject = ?", f.subject],
      ["status = ?", f.status],
      ["unaccent(name || ' ' || email || ' ' || message) LIKE ?", likeNormalized(f.search)],
    ]);
  }

  return {
    ...crud,

    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM messages ${where} ORDER BY id DESC`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const { total } = db.prepare(`SELECT COUNT(*) AS total FROM messages ${where}`).get(...params);
      return {
        total,
        byStatus: countBy(db, "messages", "status", where, params),
        bySubject: countBy(db, "messages", "subject", where, params),
      };
    },
  };
};

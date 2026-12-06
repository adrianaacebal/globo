<<<<<<< HEAD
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
=======
// messagesModel.js  ->  the SQL of the messages table.
const { crud, where, countGroups, searchParam } = require("./sql");

const FIELDS = { name: "name", email: "email", subject: "subject", message: "message", status: "status", createdAt: "created_at" };

module.exports = function messagesModel(db) {
  const base = crud(db, "messages", FIELDS);

  const filter = (f) =>
    where([
      ...(f.subject ? [["subject = ?", f.subject]] : []),
      ...(f.status ? [["status = ?", f.status]] : []),
      ...(f.search ? [["normalize(name || email || message) LIKE ?", searchParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/messages?subject=&status=&search=  (newest first)
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id DESC`).all(...w.params);
    },

    // GET /api/messages/stats
    stats(filters) {
      const w = filter(filters);
      const { total } = db.prepare(`SELECT COUNT(*) AS total FROM messages${w.sql}`).get(...w.params);
      return {
        total,
        byStatus: countGroups(db, "messages", "status", w),
        bySubject: countGroups(db, "messages", "subject", w),
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      };
    },
  };
};

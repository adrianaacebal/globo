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
      };
    },
  };
};

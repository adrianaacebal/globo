// usersModel.js -> the only code that runs SQL on the users table.
// It never sees a plain password: authController hashes it with bcrypt first.
const { toBool } = require("./helpers");

module.exports = function usersModel(db) {
  // Row -> user object used inside the server (it still carries passwordHash for login).
  function toUser(row) {
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.password_hash,
      role: row.role,
      discountCode: row.discount_code,
      discountUsed: toBool(row.discount_used),
      createdAt: row.created_at,
    };
  }

  return {
    findById(id) {
      return toUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
    },

    // email is declared COLLATE NOCASE, so "Alice@Example.com" finds "alice@example.com".
    findByEmail(email) {
      return toUser(db.prepare("SELECT * FROM users WHERE email = ?").get(email));
    },

    create({ name, email, passwordHash, role = "customer", discountCode = null }) {
      const info = db
        .prepare("INSERT INTO users (name, email, password_hash, role, discount_code) VALUES (?, ?, ?, ?, ?)")
        .run(name, email, passwordHash, role, discountCode);
      return this.findById(info.lastInsertRowid);
    },

    discountCodeExists(code) {
      return Boolean(db.prepare("SELECT 1 FROM users WHERE discount_code = ?").get(code));
    },

    markDiscountUsed(id) {
      db.prepare("UPDATE users SET discount_used = 1 WHERE id = ?").run(id);
    },
  };
};

<<<<<<< HEAD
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
=======
// usersModel.js  ->  the SQL of the users table and of each user's order history.
const { crud } = require("./sql");

const FIELDS = {
  name: "name",
  email: "email",
  passwordHash: "password_hash", // only the bcrypt hash, never the password (migrations/004_auth.sql)
  role: "role", // "customer" or "admin"
  discountCode: "discount_code",
  discountUsed: "discount_used",
};

module.exports = function usersModel(db) {
  const base = crud(db, "users", FIELDS, ["discountUsed"]);

  // The lines of an order of the history: [{ dish, quantity }].
  const itemsOf = db.prepare("SELECT dish, quantity FROM user_order_items WHERE order_id = ? ORDER BY id");

  const historySelect = `SELECT id, date, restaurant, location, type, payment, subtotal, discount,
      delivery_fee AS deliveryFee, delivery_fee_percent AS deliveryFeePercent, total
    FROM user_orders`;

  const withItems = (order) => ({ ...order, items: itemsOf.all(order.id) });

  // Saves one order and its lines together: if a line fails, the order is not saved either.
  const saveOrder = db.transaction((userId, order) => {
    const { lastInsertRowid: orderId } = db
      .prepare(
        `INSERT INTO user_orders
           (user_id, date, restaurant, location, type, payment, subtotal, discount, delivery_fee, delivery_fee_percent, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        userId,
        order.date,
        order.restaurant,
        order.location,
        order.type,
        order.payment ?? null,
        order.subtotal,
        order.discount,
        order.deliveryFee,
        order.deliveryFeePercent,
        order.total
      );
    const addItem = db.prepare("INSERT INTO user_order_items (order_id, dish, quantity) VALUES (?, ?, ?)");
    for (const { dish, quantity } of order.items) addItem.run(orderId, dish, quantity);
    return orderId;
  });

  return {
    ...base,

    // The user with that email (any case, thanks to COLLATE NOCASE), or null.
    findByEmail(email) {
      return base.fromRow(db.prepare(`${base.select} WHERE email = ?`).get(String(email)));
    },

    // The user whose welcome code is that one, or null.
    findByDiscountCode(code) {
      return base.fromRow(db.prepare(`${base.select} WHERE discount_code = ?`).get(code));
    },

    // Adds an order to the user's history and returns it as it was saved (with its id).
    addOrder(userId, order) {
      const id = saveOrder(userId, order);
      return withItems(db.prepare(`${historySelect} WHERE id = ?`).get(id));
    },

    // The user's history, newest first (GET /orders).
    listOrders(userId) {
      return db.prepare(`${historySelect} WHERE user_id = ? ORDER BY id DESC`).all(userId).map(withItems);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    },
  };
};

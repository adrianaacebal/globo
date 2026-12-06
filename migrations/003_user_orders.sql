-- =====================================================================================
-- 003_user_orders.sql  ->  the order history of each user (GET /orders, order.html).
-- =====================================================================================
-- In Practice 1 this history was an array "orders" inside each user of data/users.json.
-- Here it becomes two tables: the order, and its lines (one row per dish).
--   user_id ON DELETE CASCADE: the history belongs to the account; without the
--     account it has no owner.
--   order_id ON DELETE CASCADE: a line only exists inside its order.
-- restaurant and location are the text the user chose (e.g. "Telepizza", "Chamberí"),
-- as in Practice 1: the admin copy of the order, with its restaurant_id, is in orders.
-- =====================================================================================
CREATE TABLE user_orders (
  id                   INTEGER PRIMARY KEY,
  user_id              INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  date                 TEXT    NOT NULL,
  restaurant           TEXT    NOT NULL,
  location             TEXT    NOT NULL,
  type                 TEXT    NOT NULL,
  payment              TEXT,
  subtotal             REAL    NOT NULL CHECK (subtotal >= 0),
  discount             REAL    NOT NULL CHECK (discount >= 0),
  delivery_fee         REAL    NOT NULL CHECK (delivery_fee >= 0),
  delivery_fee_percent REAL    NOT NULL CHECK (delivery_fee_percent >= 0),
  total                REAL    NOT NULL
);
CREATE INDEX user_orders_user_id ON user_orders (user_id);

CREATE TABLE user_order_items (
  id       INTEGER PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES user_orders (id) ON DELETE CASCADE,
  dish     TEXT    NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity >= 1)
);
CREATE INDEX user_order_items_order_id ON user_order_items (order_id);

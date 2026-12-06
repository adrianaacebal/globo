-- =====================================================================================
-- 003_order_history.sql -> orders placed from the web now belong to a user and keep their dishes.
-- In Practice 1 each user's history lived inside data/users.json; now it is plain SQL:
--   orders.user_id      -> who placed it. ON DELETE SET NULL: deleting an account keeps the
--                          order (the restaurant still needs it) but forgets who made it.
--   order_items         -> one row per dish of an order (the N-M between orders and dishes).
--       order_id  ON DELETE CASCADE: the lines disappear with their order.
--       dish_id   ON DELETE SET NULL: if a dish leaves the menu, old orders keep dish_name
--                 and unit_price, which are a copy of what the customer actually paid.
-- SQLite cannot ADD COLUMN with a non-constant default, so created_at is filled by the model.
-- =====================================================================================
ALTER TABLE orders ADD COLUMN user_id INTEGER REFERENCES users (id) ON DELETE SET NULL;
ALTER TABLE orders ADD COLUMN location TEXT;
ALTER TABLE orders ADD COLUMN payment TEXT CHECK (payment IS NULL OR payment IN ('cash', 'card'));
ALTER TABLE orders ADD COLUMN subtotal REAL CHECK (subtotal IS NULL OR subtotal >= 0);
ALTER TABLE orders ADD COLUMN discount REAL CHECK (discount IS NULL OR discount >= 0);
ALTER TABLE orders ADD COLUMN delivery_fee REAL CHECK (delivery_fee IS NULL OR delivery_fee >= 0);
ALTER TABLE orders ADD COLUMN delivery_fee_percent INTEGER CHECK (delivery_fee_percent IS NULL OR delivery_fee_percent BETWEEN 0 AND 100);
ALTER TABLE orders ADD COLUMN created_at TEXT;
CREATE INDEX idx_orders_user ON orders (user_id);

CREATE TABLE order_items (
  id         INTEGER PRIMARY KEY,
  order_id   INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  dish_id    INTEGER REFERENCES dishes (id) ON DELETE SET NULL,
  dish_name  TEXT    NOT NULL,
  unit_price REAL    NOT NULL CHECK (unit_price >= 0),
  quantity   INTEGER NOT NULL CHECK (quantity >= 1)
);
CREATE INDEX idx_order_items_order ON order_items (order_id);

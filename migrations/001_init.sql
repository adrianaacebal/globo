-- =====================================================================================
-- 001_init.sql -> one table per Practice 1 resource.
-- Every CHECK mirrors a rule that src/validators/ already enforces, so the database
-- refuses the same bad data even if some code skips the validator.
-- Booleans are INTEGER 0/1 (SQLite has no BOOLEAN type); the models turn them into true/false.
-- =====================================================================================

-- Restaurants: one row per local of a brand (main resource).
CREATE TABLE restaurants (
  id       INTEGER PRIMARY KEY,
  name     TEXT    NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  brand    TEXT    NOT NULL CHECK (brand IN ('burgerking', 'mcdonalds', 'sushita', 'telepizza', 'honestgreens')),
  area     TEXT    NOT NULL CHECK (area IN ('Centro', 'Chamartín', 'Chamberí', 'Fuencarral', 'Moncloa', 'Retiro', 'Tetuán')),
  type     TEXT    NOT NULL CHECK (type IN ('burger', 'pizza', 'sushi', 'vegan')),
  delivery INTEGER NOT NULL CHECK (delivery IN (0, 1)),
  lat      REAL    NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lon      REAL    NOT NULL CHECK (lon BETWEEN -180 AND 180)
);

-- Dishes: the menu of a BRAND (every local of the brand shares it).
-- UNIQUE (brand, name): a brand cannot have two dishes with the same name (the 409 rule).
CREATE TABLE dishes (
  id       INTEGER PRIMARY KEY,
  name     TEXT    NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  brand    TEXT    NOT NULL CHECK (brand IN ('burgerking', 'mcdonalds', 'sushita', 'telepizza', 'honestgreens')),
  category TEXT    NOT NULL CHECK (category IN ('main', 'side', 'drink', 'dessert')),
  price    REAL    NOT NULL CHECK (price BETWEEN 0.1 AND 500),
  UNIQUE (brand, name COLLATE NOCASE)
);

-- Riders: delivery drivers.
CREATE TABLE riders (
  id        INTEGER PRIMARY KEY,
  name      TEXT    NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  vehicle   TEXT    NOT NULL CHECK (vehicle IN ('bike', 'motorbike', 'car')),
  area      TEXT    NOT NULL CHECK (area IN ('Centro', 'Chamartín', 'Chamberí', 'Fuencarral', 'Moncloa', 'Retiro', 'Tetuán')),
  available INTEGER NOT NULL CHECK (available IN (0, 1)),
  rating    REAL    NOT NULL CHECK (rating BETWEEN 0 AND 5)
);

-- Coupons: discount codes typed in the order page. code is stored in upper case and is unique.
CREATE TABLE coupons (
  id         INTEGER PRIMARY KEY,
  code       TEXT    NOT NULL UNIQUE CHECK (length(code) BETWEEN 3 AND 20 AND code = upper(code)),
  percent    INTEGER NOT NULL CHECK (typeof(percent) = 'integer' AND percent BETWEEN 1 AND 90),
  active     INTEGER NOT NULL CHECK (active IN (0, 1)),
  order_type TEXT    NOT NULL CHECK (order_type IN ('all', 'delivery', 'pickup'))
);

-- Orders managed from the admin page.
--   restaurant_id ON DELETE RESTRICT: an order is a money record, so a restaurant that still has
--     orders cannot be deleted (the API answers 409 instead of silently losing them).
--   rider_id ON DELETE SET NULL: if a rider leaves, their orders stay, just without a rider
--     (the same thing deleteRider did by hand in Practice 1).
CREATE TABLE orders (
  id            INTEGER PRIMARY KEY,
  customer      TEXT    NOT NULL CHECK (length(customer) BETWEEN 2 AND 60),
  restaurant_id INTEGER NOT NULL REFERENCES restaurants (id) ON DELETE RESTRICT,
  rider_id      INTEGER REFERENCES riders (id) ON DELETE SET NULL,
  type          TEXT    NOT NULL CHECK (type IN ('delivery', 'pickup')),
  status        TEXT    NOT NULL CHECK (status IN ('pending', 'preparing', 'on-the-way', 'delivered', 'cancelled')),
  total         REAL    NOT NULL CHECK (total BETWEEN 0 AND 1000),
  paid          INTEGER NOT NULL CHECK (paid IN (0, 1)),
  CHECK (type = 'delivery' OR rider_id IS NULL)          -- a pickup order has no rider
);
CREATE INDEX idx_orders_restaurant ON orders (restaurant_id);
CREATE INDEX idx_orders_rider ON orders (rider_id);

-- Reviews of a restaurant.
--   restaurant_id ON DELETE CASCADE: a review only makes sense next to its restaurant.
CREATE TABLE reviews (
  id            INTEGER PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants (id) ON DELETE CASCADE,
  author        TEXT    NOT NULL CHECK (length(author) BETWEEN 2 AND 40),
  rating        INTEGER NOT NULL CHECK (typeof(rating) = 'integer' AND rating BETWEEN 1 AND 5),
  comment       TEXT    NOT NULL CHECK (length(comment) BETWEEN 3 AND 300),
  verified      INTEGER NOT NULL CHECK (verified IN (0, 1))
);
CREATE INDEX idx_reviews_restaurant ON reviews (restaurant_id);

-- Complaints sent from the "Report a problem" form. created_at is set by the server.
CREATE TABLE complaints (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  email      TEXT NOT NULL CHECK (length(email) <= 100 AND email LIKE '%_@_%._%' AND email = lower(email)),
  brand      TEXT NOT NULL CHECK (brand IN ('burgerking', 'mcdonalds', 'sushita', 'telepizza', 'honestgreens')),
  type       TEXT NOT NULL CHECK (type IN ('delivery', 'food', 'payment', 'other')),
  date       TEXT NOT NULL CHECK (date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND date(date) = date),  -- a real calendar day; "not in the future" stays in the validator (CHECK cannot use 'now')
  message    TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 1000),
  status     TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in progress', 'resolved')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Messages sent from the contact form.
CREATE TABLE messages (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  email      TEXT NOT NULL CHECK (length(email) <= 100 AND email LIKE '%_@_%._%' AND email = lower(email)),
  subject    TEXT NOT NULL CHECK (subject IN ('order', 'restaurant', 'account', 'other')),
  message    TEXT NOT NULL CHECK (length(message) BETWEEN 10 AND 1000),
  status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'answered')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

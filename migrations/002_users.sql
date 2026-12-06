-- =====================================================================================
<<<<<<< HEAD
-- 002_users.sql -> accounts for Part B (authentication).
--   password_hash: only the bcrypt hash is stored, never the password itself.
--   role: 'customer' (anyone who signs up) or 'admin' (manages the resources).
--   discount_code: the welcome code a new customer gets (10 % off, usable once).
-- =====================================================================================
CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  name          TEXT    NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE CHECK (length(email) <= 100 AND email LIKE '%_@_%._%'),
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  discount_code TEXT    UNIQUE,
  discount_used INTEGER NOT NULL DEFAULT 0 CHECK (discount_used IN (0, 1)),
  created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
=======
-- 002_users.sql  ->  the accounts of the web (login.html), for Part B.
-- =====================================================================================
-- email is unique without caring about upper/lower case (COLLATE NOCASE), so
-- "Ana@Mail.com" and "ana@mail.com" are the same account.
-- discount_code: the welcome code every new user gets (10 %), usable only once.
-- NOTE: password is still the Practice 1 plain text; Part B replaces it with a bcrypt hash.
-- =====================================================================================
CREATE TABLE users (
  id            INTEGER PRIMARY KEY,
  name          TEXT    NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE CHECK (length(email) <= 100),
  password      TEXT    NOT NULL,
  discount_code TEXT    UNIQUE,
  discount_used INTEGER NOT NULL DEFAULT 0 CHECK (discount_used IN (0, 1))
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
);

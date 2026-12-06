-- =====================================================================================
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
);

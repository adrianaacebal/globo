-- =====================================================================================
-- 004_auth.sql  ->  what Part B (authentication and authorization) needs.
-- =====================================================================================
-- 1. users.password becomes password_hash: from now on only a bcrypt hash is stored,
--    never the password itself. (A database created before this migration still has
--    plain-text passwords there, which never match a hash: run npm run db:reset.)
-- 2. users.role: 'customer' (every account created with sign-up) or 'admin'
--    (may create, edit and delete restaurants, dishes, riders, coupons, orders...).
-- 3. reviews.user_id: the owner of the review, taken from the logged-in user, never
--    from the request body. Only the owner (or an admin) may edit or delete it.
--    ON DELETE SET NULL: if the account is deleted, its reviews stay, with no owner.
-- =====================================================================================
ALTER TABLE users RENAME COLUMN password TO password_hash;

ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin'));

ALTER TABLE reviews ADD COLUMN user_id INTEGER REFERENCES users (id) ON DELETE SET NULL;
CREATE INDEX reviews_user_id ON reviews (user_id);

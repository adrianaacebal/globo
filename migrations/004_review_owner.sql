-- =====================================================================================
-- 004_review_owner.sql -> a review belongs to the user who wrote it (Part B authorization:
-- only its owner, or an admin, may edit or delete it). The owner always comes from the
-- logged-in user, never from the request body.
--   ON DELETE SET NULL: if the account is deleted the review stays, owned by nobody
--   (so from then on only an admin can change it).
-- =====================================================================================
ALTER TABLE reviews ADD COLUMN user_id INTEGER REFERENCES users (id) ON DELETE SET NULL;
CREATE INDEX idx_reviews_user ON reviews (user_id);

// reviewsModel.js  ->  the SQL of the reviews table.
const { crud, where, countGroups, searchParam } = require("./sql");

// userId: the owner of the review (the user who wrote it), set from the login token.
const FIELDS = {
  restaurantId: "restaurant_id",
  userId: "user_id",
  author: "author",
  rating: "rating",
  comment: "comment",
  verified: "verified",
};

module.exports = function reviewsModel(db) {
  const base = crud(db, "reviews", FIELDS, ["verified"]);

  const filter = (f) =>
    where([
      ...(f.restaurantId !== undefined ? [["restaurant_id = ?", f.restaurantId]] : []),
      ...(f.rating !== undefined ? [["rating = ?", f.rating]] : []),
      ...(f.verified !== undefined ? [["verified = ?", f.verified]] : []),
      // search looks in the author and the comment together, as in Practice 1.
      ...(f.search ? [["normalize(author || comment) LIKE ?", searchParam(f.search)]] : []),
    ]);

  return {
    ...base,

    // GET /api/reviews?restaurantId=&rating=&verified=&search=
    list(filters) {
      const w = filter(filters);
      return db.prepare(`${base.select}${w.sql} ORDER BY id`).all(...w.params).map(base.fromRow);
    },

    // GET /api/reviews/stats
    stats(filters) {
      const w = filter(filters);
      const totals = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(verified), 0) AS verified,
                  COALESCE(ROUND(AVG(rating), 2), 0) AS averageRating
           FROM reviews${w.sql}`
        )
        .get(...w.params);
      return { ...totals, byRating: countGroups(db, "reviews", "rating", w) };
    },
  };
};

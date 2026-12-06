// reviewsModel.js -> the only code that runs SQL on the reviews table.
const { toInt, likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function reviewsModel(db) {
  const crud = createCrud(db, "reviews", {
    restaurantId: { col: "restaurant_id" },
    author: { col: "author" },
    rating: { col: "rating" },
    comment: { col: "comment" },
    verified: { col: "verified", bool: true },
    // The owner: set once from the logged-in user when the review is created; PUT/PATCH never change it.
    userId: { col: "user_id", readOnly: true },
  });

  function filtersToWhere(f) {
    return buildWhere([
      ["restaurant_id = ?", f.restaurantId],
      ["rating = ?", f.rating],
      ["verified = ?", toInt(f.verified)],
      ["unaccent(author || ' ' || comment) LIKE ?", likeNormalized(f.search)],
    ]);
  }

  return {
    ...crud,

    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM reviews ${where} ORDER BY id`).all(...params).map(crud.toApi);
    },

    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const row = db
        .prepare(
          `SELECT COUNT(*) AS total, COALESCE(SUM(verified), 0) AS verified,
                  ROUND(AVG(rating), 2) AS averageRating
           FROM reviews ${where}`
        )
        .get(...params);
      return {
        total: row.total,
        verified: row.verified,
        averageRating: row.averageRating ?? 0,
        byRating: countBy(db, "reviews", "rating", where, params),
      };
    },
  };
};

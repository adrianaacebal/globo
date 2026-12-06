// restaurantsModel.js -> the only code that runs SQL on the restaurants table.
const { toInt, likeNormalized, buildWhere, countBy, createCrud } = require("./helpers");

module.exports = function restaurantsModel(db) {
  const crud = createCrud(db, "restaurants", {
    name: { col: "name" },
    brand: { col: "brand" },
    area: { col: "area" },
    type: { col: "type" },
    delivery: { col: "delivery", bool: true },
    lat: { col: "lat" },
    lon: { col: "lon" },
  });

  // ?search=&brand=&area=&type=&delivery= -> WHERE ... (search looks in the name and the area,
  // ignoring case and accents: "chamberi" finds "Chamberí").
  function filtersToWhere(f) {
    const search = likeNormalized(f.search);
    return buildWhere([
      ["brand = ?", f.brand],
      ["area = ?", f.area],
      ["type = ?", f.type],
      ["delivery = ?", toInt(f.delivery)],
      ["(unaccent(name) LIKE ? OR unaccent(area) LIKE ?)", search && [search, search]],
    ]);
  }

  return {
    ...crud,

    // GET /api/restaurants -> the restaurants that match every filter sent
    list(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      return db.prepare(`SELECT * FROM restaurants ${where} ORDER BY id`).all(...params).map(crud.toApi);
    },

    // GET /api/restaurants/stats -> counts computed by SQL (COUNT, SUM, GROUP BY)
    stats(filters = {}) {
      const { where, params } = filtersToWhere(filters);
      const { total, withDelivery } = db
        .prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(delivery), 0) AS withDelivery FROM restaurants ${where}`)
        .get(...params);
      return {
        total,
        withDelivery,
        pickupOnly: total - withDelivery,
        byBrand: countBy(db, "restaurants", "brand", where, params),
        byArea: countBy(db, "restaurants", "area", where, params),
        byType: countBy(db, "restaurants", "type", where, params),
      };
    },
  };
};

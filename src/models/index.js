// =====================================================================================
// models/index.js -> hands THE ONE database connection to every model.
// =====================================================================================
// Controllers do   const models = require("../models")   and then
//   models.restaurants.list(filters), models.users.findByEmail(email), ...
// They never write SQL: routes -> controllers -> models -> database.
// =====================================================================================
const db = require("../db/connection");

module.exports = {
  db,
  restaurants: require("./restaurantsModel")(db),
  dishes: require("./dishesModel")(db),
  riders: require("./ridersModel")(db),
  coupons: require("./couponsModel")(db),
  orders: require("./ordersModel")(db),
  reviews: require("./reviewsModel")(db),
  complaints: require("./complaintsModel")(db),
  messages: require("./messagesModel")(db),
  users: require("./usersModel")(db),
};

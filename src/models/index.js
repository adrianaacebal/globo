// =====================================================================================
// models/index.js  ->  hands the ONE database connection to every model.
// =====================================================================================
// The controllers do  const models = require("../models")  and then call
// models.dishes.findById(3), models.orders.create(...)... as they called store.js
// in Practice 1. The models are the only code that writes SQL.
// =====================================================================================
const db = require("../db/connection");

module.exports = {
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

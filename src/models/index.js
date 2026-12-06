// =====================================================================================
<<<<<<< HEAD
// models/index.js -> hands THE ONE database connection to every model.
// =====================================================================================
// Controllers do   const models = require("../models")   and then
//   models.restaurants.list(filters), models.users.findByEmail(email), ...
// They never write SQL: routes -> controllers -> models -> database.
=======
// models/index.js  ->  hands the ONE database connection to every model.
// =====================================================================================
// The controllers do  const models = require("../models")  and then call
// models.dishes.findById(3), models.orders.create(...)... as they called store.js
// in Practice 1. The models are the only code that writes SQL.
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
// =====================================================================================
const db = require("../db/connection");

module.exports = {
<<<<<<< HEAD
  db,
=======
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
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

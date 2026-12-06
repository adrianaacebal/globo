// =====================================================================================
// CONTROLADOR DEL FLUJO DE PEDIDO DE LA WEB -> /api/checkout/...
// =====================================================================================
<<<<<<< HEAD
//   POST /api/checkout/validate  (logged in)  restaurant + area exist?           -> 200 | 400 | 404
//   POST /api/checkout/total     (optional)   price breakdown computed by server -> 200 | 400 | 404
//   POST /api/checkout           (logged in)  place the order (asks the password) -> 201 | 400 | 404
//   GET  /api/checkout/orders    (logged in)  my order history                    -> 200
// The customer and the owner of the order come from the token (req.user), never from the body.
// =====================================================================================
const bcrypt = require("bcrypt");
const models = require("../models");
const { ORDER_TYPES, PAYMENT_METHODS } = require("../constants");
=======
// Logica del flujo de pedido de la web: /order, /order/total y /orders (historial del usuario conectado)
//
// Asi es el recorrido completo de un pedido en la web (order.html):
//   0) POST /login (authController.js): el usuario entra y recibe un token.
//   1) POST /order: el usuario elige restaurante, zona (location) y tipo (delivery = a domicilio,
//      pickup = recoger en el local). El servidor comprueba que esa marca tiene un local en esa zona.
//   2) POST /order/total: el usuario elige platos y cantidades (y si quiere, un codigo de
//      descuento). El servidor calcula el precio: subtotal, envio, descuento y total.
//      Solo calcula, no guarda nada. Se puede llamar tantas veces como se quiera.
//   3) POST /orders: el usuario confirma escribiendo otra vez su contrasena. El servidor vuelve
//      a calcular el precio, guarda el pedido en el historial del usuario y ademas lo da de alta
//      en /api/orders (para que se pueda gestionar: estado, repartidor...).
//   4) GET /orders: el usuario ve su historial de pedidos.
//
// ¿Por que el PRECIO se calcula en el SERVIDOR y no en el navegador?
//   Por SEGURIDAD. Todo lo que pasa en el navegador lo puede cambiar el usuario (por ejemplo
//   con las herramientas de desarrollador). Si el navegador mandara "total: 1 €", alguien podria
//   pagar menos. Por eso el navegador solo manda QUE platos quiere y CUANTOS, y el servidor busca
//   los precios en su propia carta (models.dishes) y hace las cuentas. Lo mismo con los descuentos:
//   el servidor comprueba que el codigo existe y que se puede usar.
//
// req.user: en las rutas protegidas (router.post("/order", requireAuth, createOrder)) el
//   middleware requireAuth se ejecuta ANTES del controlador. Lee el token de la cabecera
//   Authorization; si no hay token valido responde 401 y el controlador ni se ejecuta.
//   Si es valido, deja el usuario conectado en req.user.
// =====================================================================================
// models = capa de datos (SQLite) (restaurants, dishes, coupons, users, orders)
const models = require("../models");
// userFromToken(req) devuelve el usuario del token JWT, o null si no hay sesion
const { userFromToken } = require("../middleware/auth");
// bcrypt compara la contrasena escrita con el hash guardado (nunca se guarda la contrasena)
const bcrypt = require("bcryptjs");
// ORDER_TYPES = ["delivery", "pickup"]
const { ORDER_TYPES } = require("../constants");
// normalize: comparar textos sin mayusculas/tildes · pickOption: busca en una lista fija y
// devuelve el valor oficial · brandKeyFromName: "Telepizza Gran Vía" -> "telepizza" ·
// round2: redondea a 2 decimales (centimos)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
const { normalize, pickOption, brandKeyFromName, round2 } = require("../utils");
const { DISCOUNT_PERCENT, deliveryFeePercent, isValidCode } = require("../pricing");

const fieldErrors = (res, errors) => res.status(400).json({ errors });

<<<<<<< HEAD
// Finds the local of a brand in an area, or explains what is wrong ({ status, errors | error }).
function findLocal(restaurant, location) {
  const brand = brandKeyFromName(restaurant);
  const locals = brand ? models.restaurants.list({ brand }) : [];
  if (locals.length === 0) return { status: 404, error: "Restaurant not found" };
  const local = locals.find((r) => normalize(r.area) === normalize(location));
=======
// -------------------------------------------------------------------------------------
// POST /order — comprueba que la marca tiene local en esa zona (requireAuth va antes)
// Operacion: PASO 1 del pedido. Comprueba restaurante + zona + tipo. No guarda nada.
//   Body: { "restaurant": "Telepizza", "location": "Chamberí", "type": "delivery" }
// Respuestas:
//   201 -> { message: "Order created", order: { name, email, type, restaurant, area } }
//   400 -> falta algun dato, el tipo no es valido, o esa marca no tiene local en esa zona
//   401 -> no ha hecho login (lo responde requireAuth)
//   404 -> no existe ningun restaurante de esa marca
// -------------------------------------------------------------------------------------
function createOrder(req, res) {
  // Datos del usuario conectado (los ha puesto requireAuth en req.user)
  const { name, email } = req.user;
  // Datos que manda el formulario
  const { restaurant, location } = req.body;
  // pickOption acepta "Delivery", "DELIVERY"... y devuelve "delivery"; si no vale, undefined
  const type = pickOption(ORDER_TYPES, req.body.type);

  // Juntamos todos los errores en un objeto para responderlos todos a la vez
  const errors = {};
  if (!restaurant) errors.restaurant = "Restaurant is required";
  if (!location) errors.location = "Location is required";
  if (!type) errors.type = `type must be one of: ${ORDER_TYPES.join(", ")}`;
  // Si hay algun error -> 400 (con return para no seguir)
  if (Object.keys(errors).length) return badRequest(res, errors);

  // Sacamos la marca del nombre ("Telepizza Gran Vía" -> "telepizza")
  const brand = brandKeyFromName(restaurant);
  // Todos los locales de esa marca (si la marca no se reconoce, lista vacia)
  const brandLocals = brand ? models.restaurants.listByBrand(brand) : [];
  // Ningun local de esa marca -> 404 Not Found
  if (brandLocals.length === 0) {
    return res.status(404).json({ error: "Restaurant not found" });
  }

  // Buscamos el local de esa marca que esta en la zona pedida (sin importar tildes/mayusculas)
  const local = brandLocals.find((r) => normalize(r.area) === normalize(location));
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (!local) {
    const areas = [...new Set(locals.map((r) => r.area))];
    return {
      status: 400,
      errors: [{ field: "location", message: `${restaurant} has no restaurant in ${location}. Available areas: ${areas.join(", ")}` }],
    };
  }
  return { local, brand };
}

// POST /api/checkout/validate  { restaurant, location, type }
function validateOrderStart(req, res) {
  const { restaurant, location } = req.body;
  const type = pickOption(ORDER_TYPES, req.body.type);
  const errors = [];
  if (!restaurant) errors.push({ field: "restaurant", message: "Restaurant is required" });
  if (!location) errors.push({ field: "location", message: "Location is required" });
  if (!type) errors.push({ field: "type", message: `type must be one of: ${ORDER_TYPES.join(", ")}` });
  if (errors.length) return fieldErrors(res, errors);

  const found = findLocal(restaurant, location);
  if (found.error) return res.status(found.status).json({ error: found.error });
  if (found.errors) return fieldErrors(res, found.errors);
  if (type === "delivery" && !found.local.delivery) {
    return fieldErrors(res, [{ field: "type", message: `${found.local.name} does not deliver: choose pick up` }]);
  }
  res.json({ order: { name: req.user.name, email: req.user.email, type, restaurant: found.local.name, area: found.local.area } });
}

// Price of an order, computed only from data in the database (the client's prices are never trusted).
function computePrice({ restaurant, items, type, travelMinutes, discountCode }, user) {
  const brand = brandKeyFromName(restaurant);
  if (!brand) return { status: 404, error: "Restaurant not found" };
  if (!Array.isArray(items) || items.length === 0) return { status: 400, error: "Choose at least one dish" };

<<<<<<< HEAD
  const menu = models.dishes.listByBrand(brand);
=======
  // items tiene que ser una lista con al menos un plato; si no, error 400
  if (!Array.isArray(items) || items.length === 0) {
    return { status: 400, error: "Choose at least one dish" };
  }

  // La carta de esa marca (los precios salen de AQUI, del servidor, nunca del navegador)
  const menu = models.dishes.listByBrand(brand);
  // ---- SUBTOTAL: precio de la comida ----
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  let subtotal = 0;
  const lines = [];
  for (const item of items) {
    const dish = menu.find((d) => d.name === item?.dish);
    if (!dish) return { status: 404, error: `Dish not found: ${item?.dish}` };
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
      return { status: 400, error: "Quantity must be a whole number from 1 to 50" };
    }
    subtotal += dish.price * quantity;
    lines.push({ dishId: dish.id, dish: dish.name, unitPrice: dish.price, quantity });
  }

  const feePercent = deliveryFeePercent(type, travelMinutes);
  const deliveryFee = (subtotal * feePercent) / 100;
  let discount = 0;
  let discountError;
  let usedWelcomeCode = false;
  if (discountCode) {
    const code = String(discountCode).trim().toUpperCase();
<<<<<<< HEAD
=======
    // Opcion A: un cupon de /api/coupons que exista, este activo y sirva para este tipo de pedido
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    const coupon = models.coupons.findUsable(code, type);
    if (coupon) {
      discount = ((subtotal + deliveryFee) * coupon.percent) / 100;
    } else if (isValidCode(code, user)) {
      discount = ((subtotal + deliveryFee) * DISCOUNT_PERCENT) / 100;
      usedWelcomeCode = true;
    } else {
      discountError = "This discount code is not valid or has already been used";
    }
  }
  return {
    subtotal: round2(subtotal),
    discount: round2(discount),
    deliveryFee: round2(deliveryFee),
    deliveryFeePercent: feePercent,
    total: round2(subtotal + deliveryFee - discount),
    discountError,
    usedWelcomeCode,
    lines,
  };
}

// POST /api/checkout/total  { restaurant, items, type, travelMinutes, discountCode }
function calculateTotal(req, res) {
<<<<<<< HEAD
  const price = computePrice(req.body, req.user);
=======
  // Esta ruta NO lleva requireAuth, asi que miramos el token "a mano": si hay usuario
  // conectado se lo pasamos (para poder aplicar su codigo de bienvenida); si no, null.
  const price = computePrice(req.body, userFromToken(req));
  // Si computePrice devolvio un error, respondemos con su codigo (400 o 404)
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  if (price.error) return res.status(price.status).json({ error: price.error });
  const { usedWelcomeCode, lines, ...breakdown } = price;
  res.json(breakdown);
}

<<<<<<< HEAD
// POST /api/checkout  { password, restaurant, location, type, items, discountCode, payment, travelMinutes }
// The password is asked again to confirm a payment: it is compared with the bcrypt hash.
async function placeOrder(req, res) {
  const user = req.user;
  const { password, restaurant, location, discountCode } = req.body;
  const type = pickOption(ORDER_TYPES, req.body.type);
  const payment = pickOption(PAYMENT_METHODS, req.body.payment);

  const errors = [];
  if (!type) errors.push({ field: "type", message: `type must be one of: ${ORDER_TYPES.join(", ")}` });
  if (!payment) errors.push({ field: "payment", message: `payment must be one of: ${PAYMENT_METHODS.join(", ")}` });
  if (typeof password !== "string" || !password) errors.push({ field: "password", message: "Write your password to confirm" });
  if (errors.length) return fieldErrors(res, errors);
  if (!(await bcrypt.compare(password, user.passwordHash))) {
    return fieldErrors(res, [{ field: "password", message: "Incorrect password" }]);
=======
// -------------------------------------------------------------------------------------
// POST /orders — confirma el pedido y lo guarda en el historial (requireAuth va antes).
// Hay que volver a escribir la contrasena.
// (es una comprobacion extra de seguridad: confirma que quien paga es de verdad el usuario)
// Operacion: PASO 3 del pedido. Confirmar y guardar.
//   Body: { password, restaurant, location, type, items, payment, travelMinutes?, discountCode? }
// Respuestas:
//   201 -> { message: "Order placed", order: { id, date, restaurant, ..., total } }
//   400 -> no hay platos o alguna cantidad no es valida
//   401 -> no ha hecho login (requireAuth) o la contrasena es incorrecta
//   404 -> el restaurante o algun plato no existe
// -------------------------------------------------------------------------------------
function saveOrder(req, res) {
  // Usuario conectado (lo pone requireAuth)
  const user = req.user;
  const { password, restaurant, location, type, items, payment } = req.body;
  // La contrasena escrita tiene que ser la del usuario; si no -> 401 Unauthorized
  if (!bcrypt.compareSync(String(password ?? ""), user.passwordHash)) {
    return res.status(401).json({ error: "Incorrect password" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  }

  const found = findLocal(restaurant, location);
  if (found.error) return res.status(found.status).json({ error: found.error });
  if (found.errors) return fieldErrors(res, found.errors);

  const price = computePrice({ ...req.body, type }, user);
  if (price.error) return res.status(price.status).json({ error: price.error });
  if (price.discountError) return fieldErrors(res, [{ field: "discountCode", message: price.discountError }]);

<<<<<<< HEAD
  const order = models.orders.placeFromWeb(
    {
=======
  // Montamos el pedido que se guarda en el historial del usuario
  // (el id lo pone la base de datos al guardarlo)
  const newOrder = {
    // Fecha y hora actual en formato texto estandar (ISO)
    date: new Date().toISOString(),
    restaurant,
    location,
    type,
    payment,
    // Guardamos solo el nombre del plato y la cantidad (como numero) de cada linea
    items: items.map(({ dish, quantity }) => ({ dish, quantity: Number(quantity) })),
    // Los importes salen del calculo del servidor
    subtotal: price.subtotal,
    discount: price.discount,
    deliveryFee: price.deliveryFee,
    deliveryFeePercent: price.deliveryFeePercent,
    total: price.total,
  };

  // Guardamos el pedido en el historial del usuario (tablas user_orders y user_order_items).
  // addOrder lo devuelve tal como quedo guardado, ya con su id.
  const order = models.users.addOrder(user.id, newOrder);
  models.users.update(user.id, {
    // El codigo de bienvenida solo vale una vez (los cupones se pueden repetir)
    // Si ya estaba usado o se acaba de usar, queda en true para siempre.
    discountUsed: Boolean(user.discountUsed || price.usedWelcomeCode),
  });

  // Tambien se guarda en el recurso /api/orders para poder gestionarlo (estado, repartidor...)
  // Para eso necesitamos el id del local: lo buscamos por marca + zona.
  const brand = brandKeyFromName(restaurant);
  const local = brand ? models.restaurants.findByBrandAndArea(brand, location) : null;
  // Solo si encontramos el local (si no, el pedido queda solo en el historial del usuario)
  if (local) {
    models.orders.create({
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      customer: user.name,
      userId: user.id,
      restaurantId: found.local.id,
      type,
      location: found.local.area,
      payment,
      paid: payment === "card",
      subtotal: price.subtotal,
      discount: price.discount,
      deliveryFee: price.deliveryFee,
      deliveryFeePercent: price.deliveryFeePercent,
      total: price.total,
    },
    price.lines
  );
  if (price.usedWelcomeCode) models.users.markDiscountUsed(user.id);
  res.status(201).json({ message: "Order placed", order, discountCode: discountCode || null });
}

<<<<<<< HEAD
// GET /api/checkout/orders -> my orders, newest first
function listMyOrders(req, res) {
  res.json(models.orders.listByUser(req.user.id));
=======
// -------------------------------------------------------------------------------------
// GET /orders — historial del usuario conectado (el mas nuevo primero)
// Operacion: PASO 4. LEER los pedidos del usuario que ha hecho login.
// Respuestas:
//   200 -> array con sus pedidos (o [] si todavia no tiene ninguno)
//   401 -> no ha hecho login (lo responde requireAuth)
// -------------------------------------------------------------------------------------
function listOrders(req, res) {
  // La base de datos devuelve sus pedidos ya ordenados, el mas nuevo primero ([] si no tiene). -> 200.
  res.json(models.users.listOrders(req.user.id));
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
}

module.exports = { validateOrderStart, calculateTotal, placeOrder, listMyOrders };

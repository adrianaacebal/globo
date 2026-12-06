// Logica del flujo de pedido de la web: /order, /order/total y /orders (historial del usuario conectado)
// ============================================================================
// CONTROLADOR DEL PROCESO DE PEDIDO ("checkout") DE LA WEB
// ----------------------------------------------------------------------------
// Que hace: todo lo que pasa cuando un usuario pide comida desde order.html:
//   POST /order        -> comprueba que el restaurante tiene local en esa zona
//   POST /order/total  -> calcula el precio (subtotal, envio, descuento y total)
//   POST /orders       -> confirma el pedido y lo guarda en su historial
//   GET  /orders       -> devuelve el historial de pedidos del usuario conectado
//
// Donde esta este archivo en el recorrido de una peticion:
//   navegador (order.html) -> app.js -> middleware (express.json, logger, y en algunas
//   rutas requireUser, que comprueba el token y deja el usuario en req.user)
//   -> routes/checkout.js -> ESTE CONTROLADOR
//   -> el controlador guarda con store.* y responde con res.status(...).json(...)
//
// Aqui las comprobaciones se hacen dentro del propio controlador (y en computePrice),
// pero la idea es la misma que con los validators: las funciones de ayuda solo
// DEVUELVEN errores, y el que llama a res.status(...) es siempre el controlador.
// ============================================================================

// store: almacen de datos (users, restaurants, dishes, coupons, orders...)
const store = require("../data/store");
// userFromRequest(req): mira el token de la peticion y devuelve el usuario (o null si no hay sesion)
const { userFromRequest } = require("../sessions");
// ORDER_TYPES: lista de tipos de pedido permitidos (por ejemplo "delivery" y "pickup")
const { ORDER_TYPES } = require("../constants");
// Funciones de ayuda: normalize (quita tildes/mayusculas para comparar textos),
// pickOption (devuelve la opcion valida que coincide o undefined),
// brandKeyFromName (pasa "McDonald's" a la clave interna de la marca) y round2 (redondea a 2 decimales)
const { normalize, pickOption, brandKeyFromName, round2 } = require("../utils");
// Reglas de precios: % del codigo de bienvenida, % de gastos de envio y si un codigo es valido
const { DISCOUNT_PERCENT, deliveryFeePercent, isValidCode } = require("../pricing");

// Respuesta 400 con todos los errores: "error" (texto para el cliente actual) + "errors" por campo
// Es una funcion flecha de una linea para no repetir el mismo res.status(400) en varios sitios.
const badRequest = (res, errors) => res.status(400).json({ error: Object.values(errors).join(". "), errors });

// POST /order — comprueba que la marca tiene local en esa zona (requireUser va antes)
// Lo llama: order.html al elegir restaurante, zona y tipo de pedido (antes de elegir los platos).
// Paso a paso:
//   1) Saca el nombre/email del usuario (req.user lo ha puesto el middleware requireUser).
//   2) Comprueba que vienen restaurant, location y un type valido -> si falta algo, 400.
//   3) Busca los locales de esa marca -> si la marca no existe o no tiene locales, 404.
//   4) Busca el local de esa zona -> si no hay, 400 diciendo que zonas si hay.
//   5) Todo bien -> 201 con los datos del pedido.
// Codigos: 201 pedido creado · 400 faltan datos o zona no valida · 404 restaurante no existe
// (si no hay sesion, requireUser ya habria respondido 401 antes de llegar aqui)
function createOrder(req, res) {
  // Destructuring: saca name y email de req.user (es como name = req.user.name; email = req.user.email)
  const { name, email } = req.user;
  const { restaurant, location } = req.body;
  // pickOption devuelve el tipo valido (de ORDER_TYPES) o undefined si lo que llego no vale
  const type = pickOption(ORDER_TYPES, req.body.type);

  // Vamos juntando todos los errores en un objeto { campo: mensaje }
  const errors = {};
  if (!restaurant) errors.restaurant = "Restaurant is required";
  if (!location) errors.location = "Location is required";
  if (!type) errors.type = `type must be one of: ${ORDER_TYPES.join(", ")}`;
  // Si hay al menos un error -> 400 Bad Request con todos ellos
  if (Object.keys(errors).length) return badRequest(res, errors);

  // Pasamos el nombre que escribio el usuario a la clave de la marca (o undefined si no existe)
  const brand = brandKeyFromName(restaurant);
  // Todos los locales de esa marca. Si la marca no existe, lista vacia []
  const brandLocals = brand ? store.restaurants.all().filter((r) => r.brand === brand) : [];
  if (brandLocals.length === 0) {
    // 404 Not Found: ese restaurante no existe en nuestros datos
    return res.status(404).json({ error: "Restaurant not found" });
  }

  // De esos locales, buscamos el que esta en la zona pedida (comparando sin tildes ni mayusculas)
  const local = brandLocals.find((r) => normalize(r.area) === normalize(location));
  if (!local) {
    // new Set(...) quita las zonas repetidas y [...] lo vuelve a convertir en array
    const allowed = [...new Set(brandLocals.map((r) => r.area))];
    // 400: la zona no es valida para esa marca; le decimos cuales si lo son
    return badRequest(res, {
      location: `The location ${location} does not exist for ${restaurant}. Available locations: ${allowed.join(", ")}`,
    });
  }

  // 201 Created: el pedido se ha "creado" (todavia no se guarda; se guarda en POST /orders)
  res.status(201).json({ message: "Order created", order: { name, email, type, restaurant: local.name, area: local.area } });
}

// Calcula el precio de un pedido. Lo usan /order/total y /orders.
// Devuelve { status, error } si algo esta mal, o el desglose del precio.
// IMPORTANTE: esta funcion NO responde (no usa res). Solo calcula y devuelve un objeto.
// Si hay un error, devuelve el codigo que habria que mandar (status) y el mensaje,
// y es el controlador que la llama quien hace res.status(price.status).json(...).
// Recibe el body del pedido ya "desmontado" con destructuring y el usuario (puede ser null).
function computePrice({ restaurant, items, type, travelMinutes, discountCode }, user) {
  const brand = brandKeyFromName(restaurant);
  // Restaurante desconocido -> 404
  if (!brand) return { status: 404, error: "Restaurant not found" };

  // items tiene que ser un array con al menos un plato -> si no, 400
  if (!Array.isArray(items) || items.length === 0) {
    return { status: 400, error: "Choose at least one dish" };
  }

  // La carta de esa marca (solo sus platos)
  const menu = store.dishes.all().filter((d) => d.brand === brand);
  let subtotal = 0;
  // Recorremos cada plato pedido: { dish: "Big Mac", quantity: 2 }
  for (const item of items) {
    // item?.dish -> el "?." evita que falle si item es null/undefined (daria undefined)
    const menuItem = menu.find((d) => d.name === item?.dish);
    // El plato no esta en la carta de esa marca -> 404
    if (!menuItem) return { status: 404, error: `Dish not found: ${item?.dish}` };

    // La cantidad tiene que ser un numero entero de 1 o mas -> si no, 400
    const qty = Number(item.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return { status: 400, error: "Quantity must be 1 or more" };
    }
    // Precio del plato (sacado de NUESTRA carta, no del navegador) x cantidad
    subtotal += menuItem.price * qty;
  }

  // 1) Envio a domicilio: % sobre el precio de la comida
  const feePercent = deliveryFeePercent(type, travelMinutes);
  const deliveryFee = (subtotal * feePercent) / 100;

  // 2) Despues, el descuento sobre comida + envio. Vale un cupon activo de /api/coupons
  //    (si es para ese tipo de pedido) o el codigo de bienvenida del propio usuario (10%)
  let discount = 0;
  let discountError;
  let usedWelcomeCode = false;
  if (discountCode) {
    // Los codigos se guardan en mayusculas: "  verano10 " -> "VERANO10"
    const code = String(discountCode).trim().toUpperCase();
    // Buscamos un cupon con ese codigo, que este activo y que valga para este tipo de pedido
    // (orderType "all" = vale para todos los tipos)
    const coupon = store.coupons.find(
      (c) => c.code === code && c.active && (c.orderType === "all" || c.orderType === type)
    );
    if (coupon) {
      // Es un cupon -> descontamos su % sobre (comida + envio)
      discount = ((subtotal + deliveryFee) * coupon.percent) / 100;
    } else if (isValidCode(code, user)) {
      // No es un cupon, pero es el codigo de bienvenida de este usuario y no lo ha usado
      discount = ((subtotal + deliveryFee) * DISCOUNT_PERCENT) / 100;
      usedWelcomeCode = true; // lo apuntamos para marcarlo como usado al confirmar (saveOrder)
    } else {
      // Codigo incorrecto: NO es un error que pare el pedido, solo se avisa y no se descuenta nada
      discountError = "This discount code is not valid or has already been used";
    }
  }

  // Todo bien: devolvemos el desglose del precio (sin status ni error)
  return {
    // Importes redondeados a centimos
    subtotal: round2(subtotal),
    discount: round2(discount),
    deliveryFee: round2(deliveryFee),
    deliveryFeePercent: feePercent,
    total: round2(subtotal + deliveryFee - discount),
    discountError,
    usedWelcomeCode,
  };
}

// POST /order/total — solo calcula, no guarda nada (el login es opcional: hace falta para el codigo)
// Lo llama: order.html cada vez que cambian los platos, el tipo de pedido o el codigo de descuento.
// Paso a paso:
//   1) Mira si hay usuario conectado (userFromRequest; si no hay, user = null y no pasa nada).
//   2) Calcula el precio con computePrice.
//   3) Si computePrice devolvio un error -> respondemos con SU codigo (400 o 404).
//   4) Si no -> 200 con el desglose (subtotal, envio, descuento, total...).
// Codigos: 200 precio calculado · 400 sin platos o cantidad mal · 404 restaurante o plato no existe
function calculateTotal(req, res) {
  const price = computePrice(req.body, userFromRequest(req));
  // price.status lo decidio computePrice (400 o 404); aqui es donde de verdad se responde
  if (price.error) return res.status(price.status).json({ error: price.error });
  // Destructuring con "...resto": sacamos usedWelcomeCode (dato interno que el navegador
  // no necesita) y todo lo demas queda en "breakdown", que es lo que mandamos
  const { usedWelcomeCode, ...breakdown } = price;
  // 200 OK (res.json sin res.status manda 200 por defecto)
  res.json(breakdown);
}

// POST /orders — confirma el pedido y lo guarda en el historial (requireUser va antes).
// Hay que volver a escribir la contrasena.
// Lo llama: order.html al pulsar el boton de confirmar/pagar.
// Paso a paso:
//   1) Comprueba la contrasena -> si no coincide, 401.
//   2) Vuelve a calcular el precio en el servidor (no nos fiamos del precio del navegador)
//      -> si hay error, 400 o 404.
//   3) Monta el objeto del pedido y lo anade al historial del usuario (store.users.update).
//   4) Si el codigo de bienvenida se ha usado, lo marca como gastado.
//   5) Guarda tambien una copia en /api/orders (store.orders.create) para poder gestionarlo.
//   6) Responde 201 con el pedido.
// Codigos: 201 pedido guardado · 400 datos del pedido mal · 401 contrasena incorrecta · 404 restaurante/plato no existe
function saveOrder(req, res) {
  // req.user lo ha dejado el middleware requireUser (el usuario de la sesion)
  const user = req.user;
  const { password, restaurant, location, type, items, payment } = req.body;
  if (password !== user.password) {
    // 401 Unauthorized: la contrasena no es la suya, no se confirma el pedido
    return res.status(401).json({ error: "Incorrect password" });
  }

  const price = computePrice(req.body, user);
  if (price.error) return res.status(price.status).json({ error: price.error });

  // El pedido tal y como se guarda en el historial del usuario
  const order = {
    id: Date.now(), // milisegundos desde 1970: sirve como id unico y sencillo
    date: new Date().toISOString(), // fecha actual en formato texto "2026-11-12T10:30:00.000Z"
    restaurant,
    location,
    type,
    payment,
    // Nos quedamos solo con dish y quantity de cada plato, y la cantidad pasada a numero
    items: items.map(({ dish, quantity }) => ({ dish, quantity: Number(quantity) })),
    subtotal: price.subtotal,
    discount: price.discount,
    deliveryFee: price.deliveryFee,
    deliveryFeePercent: price.deliveryFeePercent,
    total: price.total,
  };

  // Guardamos en el usuario: su historial anterior (o [] si no tenia) + el pedido nuevo al final.
  // [...lista, nuevo] crea un array nuevo con todo lo de antes mas el nuevo elemento.
  store.users.update(user.id, {
    orders: [...(user.orders || []), order],
    // El codigo de bienvenida solo vale una vez (los cupones se pueden repetir)
    discountUsed: Boolean(user.discountUsed || price.usedWelcomeCode),
  });

  // Tambien se guarda en el recurso /api/orders para poder gestionarlo (estado, repartidor...)
  const brand = brandKeyFromName(restaurant);
  // Buscamos el local concreto (marca + zona) para saber su id
  const local = store.restaurants.find((r) => r.brand === brand && normalize(r.area) === normalize(location));
  if (local) {
    store.orders.create({
      customer: user.name,
      restaurantId: local.id,
      riderId: null, // todavia no tiene repartidor asignado
      type: pickOption(ORDER_TYPES, type) || "delivery", // si el tipo no es valido, "delivery" por defecto
      status: "pending", // estado inicial: pendiente
      total: price.total,
      paid: payment === "card", // con tarjeta ya esta pagado; en efectivo se paga al recibirlo
    });
  }

  // 201 Created: el pedido se ha guardado
  res.status(201).json({ message: "Order placed", order });
}

// GET /orders — historial del usuario conectado (el mas nuevo primero)
// Lo llama: la pagina del historial de pedidos (con el token de sesion; requireUser va antes).
// Codigos: 200 siempre (si no tiene pedidos, devuelve []). Sin sesion, requireUser ya respondio 401.
function listOrders(req, res) {
  // .slice() hace una COPIA del array para que .reverse() no le de la vuelta al original guardado.
  // .reverse() lo invierte: como los nuevos se anaden al final, asi el mas nuevo sale primero.
  res.json((req.user.orders || []).slice().reverse());
}

// Exportamos las funciones para que routes/checkout.js las conecte con sus URLs
module.exports = { createOrder, calculateTotal, saveOrder, listOrders };

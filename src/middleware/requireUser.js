// Solo deja pasar si la peticion trae un token valido (Authorization: Bearer <token>).
// Deja el usuario conectado en req.user.
//
// requireUser.js es un middleware de RUTA (no de toda la app): solo se pone en las rutas que
// necesitan login, por ejemplo en routes/checkout.js -> router.post("/order", requireUser, createOrder).
// Flujo: crud.js -> app.js -> middleware -> routes -> [requireUser] -> controller -> validator -> store
// Hace de "portero": si no hay usuario corta con 401; si lo hay, deja pasar al controlador.
const { userFromRequest } = require("../sessions");

// Parametros: req (peticion), res (respuesta) y next (pasar al siguiente: el controlador)
function requireUser(req, res, next) {
  // Miramos el token de la cabecera Authorization y buscamos a que usuario pertenece
  const user = userFromRequest(req);
  if (!user) {
    // 401 = "no autorizado": no hay login. needLogin: true avisa a la web de que debe ir a login.html
    // El "return" hace que la funcion termine aqui y NO se llame a next()
    return res.status(401).json({ error: "You need to log in to order", needLogin: true });
  }
  // Guardamos el usuario en req para que el controlador lo tenga a mano (req.user.email, req.user.name...)
  req.user = user;
  next(); // todo bien: seguimos hacia el controlador
}

module.exports = requireUser;

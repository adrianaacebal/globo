// Sesiones: al hacer login el servidor da un "token" (texto aleatorio) que el navegador guarda
// y manda en la cabecera Authorization: Bearer <token>. Asi sabemos quien es.
// Se guardan en memoria: si se reinicia el servidor hay que volver a hacer login.
// =====================================================================================
// sessions.js: ayuda para saber QUIEN hace la peticion. Encaja en el flujo asi:
//   crud.js (manda el token) -> app.js -> middleware -> routes -> requireUser (usa userFromRequest)
//   -> controller. Y el controlador de login usa newSession para crear el token.
// =====================================================================================
// crypto: modulo de Node para crear texto aleatorio (imposible de adivinar)
const crypto = require("crypto");
// store: la capa de datos, para buscar al usuario por su email
const store = require("./data/store");

// Un Map es como un objeto "diccionario": guarda parejas clave -> valor
const sessions = new Map(); // token -> email

// Crea una sesion nueva cuando el usuario hace login.
// Parametro: user (el usuario que acaba de entrar, necesitamos su email)
// Devuelve: el token (texto largo aleatorio) que el navegador guardara
function newSession(user) {
  // 24 bytes aleatorios convertidos a texto hexadecimal (48 caracteres)
  const token = crypto.randomBytes(24).toString("hex");
  sessions.set(token, user.email); // apuntamos: este token pertenece a este email
  return token;
}

// Devuelve el usuario conectado, o null si no hay token valido
// Parametro: req (la peticion; de ella leemos la cabecera Authorization)
function userFromRequest(req) {
  // Si no viene cabecera usamos "" para que lo siguiente no falle
  const header = req.headers.authorization || "";
  // La cabecera es "Bearer abc123...": slice(7) quita los 7 caracteres de "Bearer " y deja solo el token
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  // Buscamos el email de ese token (undefined si el token no existe)
  const email = sessions.get(token);
  // Si hay email buscamos el usuario completo en el store; si no, null (no hay nadie conectado)
  return email ? store.users.find((u) => u.email === email) : null;
}

module.exports = { newSession, userFromRequest };

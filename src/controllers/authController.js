// =====================================================================================
// CONTROLADOR DE AUTENTICACION (authController.js)  ->  Parte B
// =====================================================================================
// Rutas del API (src/routes/auth.js):
//   POST /api/auth/signup  -> crear cuenta            { name, email, password }
//   POST /api/auth/login   -> iniciar sesion          { email, password }
//   GET  /api/auth/me      -> quien soy (necesita el token)
// Y la ruta antigua de la web (src/routes/checkout.js), que usa login.html hasta que la
// app de React (Parte C) la sustituya:
//   POST /login            -> si el email existe hace login; si no, crea la cuenta
//
// CONTRASENAS: nunca se guardan. Se guarda su HASH bcrypt (columna password_hash): un
// texto que se calcula a partir de la contrasena pero del que no se puede volver atras.
// Para hacer login, bcrypt calcula el hash de lo que escribe el usuario y lo compara.
// bcrypt anade una "sal" aleatoria a cada hash (dos usuarios con la misma contrasena
// tienen hashes distintos) y es lento a proposito (coste 10), para que probar millones
// de contrasenas sea muy caro.
//
// Despues del registro o del login se devuelve un TOKEN (JWT, ver src/middleware/auth.js)
// que el navegador manda en la cabecera Authorization: Bearer <token>.
//
// Cada usuario nuevo recibe un CODIGO DE DESCUENTO DE BIENVENIDA (ej: "GLOBO-3F9A1C",
// un 10%) que puede usar UNA sola vez al hacer un pedido.
// =====================================================================================
const bcrypt = require("bcryptjs");
// models = capa de datos (SQLite) (aqui usamos models.users)
const models = require("../models");
const { signToken, publicUser } = require("../middleware/auth");
const { validateSignup, validateLogin } = require("../validators/authValidator");
// DISCOUNT_PERCENT = 10 (% del codigo de bienvenida) · newDiscountCode() genera "GLOBO-XXXXXX"
const { DISCOUNT_PERCENT, newDiscountCode } = require("../pricing");

// Coste de bcrypt: cuantas vueltas da (2^10). Mas alto = mas seguro pero mas lento.
const BCRYPT_COST = 10;

// El mismo mensaje si el email no existe o si la contrasena esta mal: asi nadie puede
// usar el login para averiguar que emails estan registrados.
const badCredentials = (res) => res.status(401).json({ error: "Incorrect email or password" });

// Crea la cuenta (con el hash de la contrasena y su codigo de bienvenida). Rol: customer.
function createAccount({ name, email, password }) {
  return models.users.create({
    name,
    email,
    passwordHash: bcrypt.hashSync(password, BCRYPT_COST),
    role: "customer",
    discountCode: newDiscountCode(),
    discountUsed: false,
  });
}

// El codigo de bienvenida, solo si todavia no lo ha usado (si no, undefined y no sale en el JSON).
const welcomeCode = (user) =>
  user.discountCode && !user.discountUsed
    ? { discountCode: user.discountCode, discountPercent: DISCOUNT_PERCENT }
    : {};

// -------------------------------------------------------------------------------------
// POST /api/auth/signup   Body: { "name": "Ana", "email": "ana@mail.com", "password": "secreto" }
// Respuestas:
//   201 -> { token, user: { id, name, email, role }, discountCode, discountPercent }
//   400 -> datos no validos: { errors: [{ field, message }] } (cada error junto a su campo)
//   409 -> ese email ya tiene cuenta
// -------------------------------------------------------------------------------------
function signup(req, res) {
  const { valid, value, errors } = validateSignup(req.body);
  if (!valid) return res.status(400).json({ errors });
  if (models.users.findByEmail(value.email)) {
    return res.status(409).json({ errors: [{ field: "email", message: "This email already has an account" }] });
  }
  const user = createAccount(value);
  res.status(201).json({ token: signToken(user), user: publicUser(user), ...welcomeCode(user) });
}

// -------------------------------------------------------------------------------------
// POST /api/auth/login   Body: { "email": "ana@mail.com", "password": "secreto" }
// Respuestas:
//   200 -> { token, user: { id, name, email, role } } (+ su codigo de bienvenida si no lo ha usado)
//   400 -> falta el email o la contrasena, o el email esta mal escrito
//   401 -> el email no existe o la contrasena no es la suya (mismo mensaje en los dos casos)
// -------------------------------------------------------------------------------------
function login(req, res) {
  const { valid, value, errors } = validateLogin(req.body);
  if (!valid) return res.status(400).json({ errors });
  const user = models.users.findByEmail(value.email);
  // compareSync calcula el hash de la contrasena escrita y lo compara con el guardado
  if (!user || !bcrypt.compareSync(value.password, user.passwordHash)) return badCredentials(res);
  res.json({ token: signToken(user), user: publicUser(user), ...welcomeCode(user) });
}

// -------------------------------------------------------------------------------------
// GET /api/auth/me   (cabecera Authorization: Bearer <token>)
// Respuestas: 200 -> { id, name, email, role } · 401 -> sin token o token no valido
// requireAuth (src/middleware/auth.js) ya ha puesto el usuario en req.user.
// -------------------------------------------------------------------------------------
function me(req, res) {
  res.json(publicUser(req.user));
}

// -------------------------------------------------------------------------------------
// POST /login — ruta de la web antigua (login.html): login y registro en un solo formulario.
//   Body: { "name": "Ana", "email": "ana@mail.com", "password": "secreto" }
// Si el email existe comprueba el nombre y la contrasena; si no, crea la cuenta.
// Respuestas:
//   200 -> login correcto: { name, email, role, token } (+ discountCode y discountPercent si aun
//          no ha usado su codigo de bienvenida)
//   201 -> cuenta creada: { name, email, role, token, firstTime: true, discountCode, discountPercent }
//   400 -> registro con datos no validos (falta el nombre, email mal escrito, contrasena corta...)
//   401 -> el email ya existe pero el nombre o la contrasena no coinciden
// -------------------------------------------------------------------------------------
function webLogin(req, res) {
  const name = String(req.body.name ?? "").trim();
  const email = String(req.body.email ?? "").trim().toLowerCase();
  const password = String(req.body.password ?? "");
  const user = email ? models.users.findByEmail(email) : null;

  // ---------- CASO 1: LOGIN (el email ya esta registrado) ----------
  if (user) {
    const sameName = user.name.trim().toLowerCase() === name.toLowerCase();
    if (!sameName || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ error: "This email is already registered. Incorrect name or password" });
    }
    return res.json({ name: user.name, email: user.email, role: user.role, token: signToken(user), ...welcomeCode(user) });
  }

  // ---------- CASO 2: REGISTRO (el email no existe) ----------
  // Mismas reglas que /api/auth/signup. Se responde con el formato de Practica 1 que espera
  // la web antigua: "error" junta los mensajes en un texto y "errors" es { campo: mensaje }.
  const { valid, value, errors } = validateSignup({ name, email, password });
  if (!valid) {
    return res.status(400).json({
      error: errors.map((e) => e.message).join(". "),
      errors: Object.fromEntries(errors.map((e) => [e.field, e.message])),
    });
  }
  const newUser = createAccount(value);
  res.status(201).json({
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    token: signToken(newUser),
    // firstTime: true le dice a la web que es un usuario nuevo (para darle la bienvenida)
    firstTime: true,
    ...welcomeCode(newUser),
  });
}

module.exports = { signup, login, me, webLogin };

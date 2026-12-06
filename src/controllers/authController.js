// =====================================================================================
<<<<<<< HEAD
// CONTROLADOR DE AUTENTICACION -> /api/auth/signup, /api/auth/login, /api/auth/me
// =====================================================================================
// Passwords are only stored as bcrypt hashes (never in plain text): bcrypt.hash adds a random
// "salt" and is slow on purpose (cost 10), so a stolen database cannot be reversed easily.
// The answer of signup and login is { token, user }: the client keeps the token and sends it
// back in the Authorization header (see middleware/auth.js).
// =====================================================================================
const bcrypt = require("bcrypt");
const models = require("../models");
const { signToken } = require("../middleware/auth");
const { DISCOUNT_PERCENT, newDiscountCode } = require("../pricing");

const BCRYPT_COST = 10;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// What the client may see of a user (never the hash).
function publicUser(user) {
  const pendingCode = user.discountCode && !user.discountUsed;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    discountCode: pendingCode ? user.discountCode : null,
    discountPercent: pendingCode ? DISCOUNT_PERCENT : null,
  };
}

// 400 errors in the same shape as every other resource: { errors: [ { field, message } ] }
function signupErrors({ name, email, password }) {
  const errors = [];
  if (!name) errors.push({ field: "name", message: "name is required" });
  else if (name.length < 2 || name.length > 60) errors.push({ field: "name", message: "name must be between 2 and 60 characters" });
  if (!email) errors.push({ field: "email", message: "email is required" });
  else if (email.length > 100 || !EMAIL_RE.test(email)) errors.push({ field: "email", message: "email must be a valid email" });
  if (!password) errors.push({ field: "password", message: "password is required" });
  else if (password.length < 8) errors.push({ field: "password", message: "password must be at least 8 characters" });
  else if (password.length > 72) errors.push({ field: "password", message: "password must be at most 72 characters" });
  return errors;
}

// Reads the three fields as clean strings (anything else becomes "").
function readCredentials(body) {
  const text = (v) => (typeof v === "string" ? v : "");
  return {
    name: text(body.name).trim(),
    email: text(body.email).trim().toLowerCase(),
    password: text(body.password),
  };
}

// -------------------------------------------------------------------------------------
// POST /api/auth/signup  { name, email, password }
//   201 { token, user } · 400 field errors · 409 email already registered
// Every new account is a "customer" (the role can never come from the body).
// -------------------------------------------------------------------------------------
async function signup(req, res) {
  const { name, email, password } = readCredentials(req.body);
  const errors = signupErrors({ name, email, password });
  if (errors.length) return res.status(400).json({ errors });
  if (models.users.findByEmail(email)) {
    return res.status(409).json({ errors: [{ field: "email", message: "This email is already registered. Log in instead." }] });
  }
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  const user = models.users.create({ name, email, passwordHash, role: "customer", discountCode: newDiscountCode() });
  res.status(201).location("/api/auth/me").json({ token: signToken(user), user: publicUser(user) });
}

// -------------------------------------------------------------------------------------
// POST /api/auth/login  { email, password }
//   200 { token, user } · 400 missing fields · 401 wrong email or password
// The 401 message is the same for "no such email" and "wrong password", so nobody can use
// the login form to find out which emails have an account.
// -------------------------------------------------------------------------------------
async function login(req, res) {
  const { email, password } = readCredentials(req.body);
  const errors = [];
  if (!email) errors.push({ field: "email", message: "email is required" });
  if (!password) errors.push({ field: "password", message: "password is required" });
  if (errors.length) return res.status(400).json({ errors });

  const user = models.users.findByEmail(email);
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!ok) return res.status(401).json({ error: "Incorrect email or password" });
  res.json({ token: signToken(user), user: publicUser(user) });
}

// GET /api/auth/me -> 200 the logged-in user (requireAuth already answered 401 otherwise)
=======
// CONTROLADOR DE AUTENTICACION (authController.js)  ->  Parte B
// =====================================================================================
// Rutas del API (src/routes/auth.js):
//   POST /api/auth/signup  -> crear cuenta            { name, email, password }
//   POST /api/auth/login   -> iniciar sesion          { email, password }
//   GET  /api/auth/me      -> quien soy (necesita el token)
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
function me(req, res) {
  res.json(publicUser(req.user));
}

<<<<<<< HEAD
module.exports = { signup, login, me, publicUser };
=======
module.exports = { signup, login, me };
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

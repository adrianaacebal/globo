// =====================================================================================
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
function me(req, res) {
  res.json(publicUser(req.user));
}

module.exports = { signup, login, me, publicUser };

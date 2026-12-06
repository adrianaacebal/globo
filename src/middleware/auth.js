// =====================================================================================
<<<<<<< HEAD
// middleware/auth.js -> WHO ARE YOU (authentication) and WHAT MAY YOU DO (authorization).
// =====================================================================================
// The client sends the token it got from /api/auth/login or /api/auth/signup in the header
//     Authorization: Bearer <token>
// The token is a JWT signed with JWT_SECRET (from .env, never written in the code). It holds
// only the user id ("sub") and expires after TOKEN_LIFETIME. Every request loads the user from
// the database again, so a deleted account stops working at once.
//
//   requireAuth          -> 401 if there is no token, it is invalid/expired or the user is gone
//   requireRole("admin") -> 403 if the logged-in user does not have that role
//   optionalAuth         -> sets req.user when a valid token comes, but never blocks
//   canEdit(user, ownerId) -> true for the owner of a record or an admin (used for 403 rules)
=======
// auth.js  ->  who is making the request (authentication) and what they may do
//              (authorization). Part B.
// =====================================================================================
// After sign-up or login the server gives the user a TOKEN: a JWT (JSON Web Token),
// a text with three parts (header.payload.signature). The payload says who the user is
// ({ sub: id, role }) and when the token expires. The signature is made with
// JWT_SECRET, which only the server knows (it lives in .env, never in the code): if
// anyone changes a single letter of the payload, the signature no longer matches.
//
// The browser sends the token in every request, in the header
//     Authorization: Bearer <token>
// and these middleware read it:
//   requireAuth          -> no token, or a wrong or expired one   -> 401 Unauthorized
//   requireRole("admin") -> there is a user, but not an admin     -> 403 Forbidden
// 401 = "we do not know who you are"; 403 = "we know who you are, and you may not".
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
// =====================================================================================
const jwt = require("jsonwebtoken");
const models = require("../models");

<<<<<<< HEAD
const TOKEN_LIFETIME = "2h";

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error("JWT_SECRET is not set. Copy .env.example to .env and set it.");
  return value;
}

// Creates the token for a user. Only the id goes inside: the role is read from the database.
function signToken(user) {
  return jwt.sign({ sub: String(user.id) }, secret(), { expiresIn: TOKEN_LIFETIME });
}

// Returns the user of the request, or null (no token, bad signature, expired, user deleted).
function userFromRequest(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  try {
    const payload = jwt.verify(header.slice(7), secret());
=======
const SECRET = process.env.JWT_SECRET;
if (!SECRET) {
  throw new Error("JWT_SECRET is missing. Copy .env.example to .env and write a long random JWT_SECRET");
}
// How long a token lasts. After that the user has to log in again.
const EXPIRES_IN = "2h";

// Creates the token of a user. Only the id and the role go inside: never the password.
function signToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role }, SECRET, { expiresIn: EXPIRES_IN });
}

// The user of the token in the Authorization header, or null if there is none or it
// is not valid. The user is read again from the database, so a deleted account or a
// changed role takes effect at once.
function userFromToken(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return null;
  try {
    // verify checks the signature and the expiry date; it throws if either is wrong.
    const payload = jwt.verify(header.slice(7), SECRET);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    return models.users.findById(Number(payload.sub));
  } catch {
    return null;
  }
}

<<<<<<< HEAD
function requireAuth(req, res, next) {
  const user = userFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: "You need to log in to do this", needLogin: true });
=======
// Only logged-in users go on. Puts the user in req.user for the controller.
function requireAuth(req, res, next) {
  const user = userFromToken(req);
  if (!user) {
    // needLogin: the React app uses it to tell an expired session from other 401s
    // (e.g. a wrong password) and send the user to the login page.
    return res.status(401).json({ error: "You need to log in", needLogin: true });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  }
  req.user = user;
  next();
}

<<<<<<< HEAD
// requireRole("admin") returns a middleware. It goes AFTER requireAuth, so req.user exists.
function requireRole(role) {
  return function (req, res, next) {
    if (req.user.role !== role) {
      return res.status(403).json({ error: `Only ${role} users can do this` });
=======
// Only users with one of these roles go on. Goes AFTER requireAuth.
// Example: router.post("/", requireAuth, requireRole("admin"), createRestaurant)
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You are not allowed to do this" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    }
    next();
  };
}

<<<<<<< HEAD
function optionalAuth(req, res, next) {
  req.user = userFromRequest(req);
  next();
}

const canEdit = (user, ownerId) => user.role === "admin" || (ownerId !== null && ownerId === user.id);

// Shortcut used by the routers: "logged in AND admin".
const adminOnly = [requireAuth, requireRole("admin")];

module.exports = { signToken, requireAuth, requireRole, optionalAuth, canEdit, adminOnly };
=======
// The public data of a user, to send in a response (never the password hash).
const publicUser = ({ id, name, email, role }) => ({ id, name, email, role });

module.exports = { signToken, userFromToken, requireAuth, requireRole, publicUser };
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

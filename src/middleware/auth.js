// =====================================================================================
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
// =====================================================================================
const jwt = require("jsonwebtoken");
const models = require("../models");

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
    return models.users.findById(Number(payload.sub));
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = userFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: "You need to log in to do this", needLogin: true });
  }
  req.user = user;
  next();
}

// requireRole("admin") returns a middleware. It goes AFTER requireAuth, so req.user exists.
function requireRole(role) {
  return function (req, res, next) {
    if (req.user.role !== role) {
      return res.status(403).json({ error: `Only ${role} users can do this` });
    }
    next();
  };
}

function optionalAuth(req, res, next) {
  req.user = userFromRequest(req);
  next();
}

const canEdit = (user, ownerId) => user.role === "admin" || (ownerId !== null && ownerId === user.id);

// Shortcut used by the routers: "logged in AND admin".
const adminOnly = [requireAuth, requireRole("admin")];

module.exports = { signToken, requireAuth, requireRole, optionalAuth, canEdit, adminOnly };

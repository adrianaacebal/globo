// =====================================================================================
// authValidator.js  ->  checks the body of sign-up and login (same format as the other
// validators: { valid, value, errors: [{ field, message }] }).
// =====================================================================================
const { validateBody } = require("./common");

const signupSchema = {
  name: { type: "text", min: 2, max: 60 },
  email: { type: "email" },
  // bcrypt only uses the first 72 bytes of a password, so longer ones are refused.
  password: { type: "text", min: 6, max: 72 },
};

const loginSchema = {
  email: { type: "email" },
  password: { type: "text", min: 1, max: 72 },
};

const validateSignup = (body) => validateBody(signupSchema, body);
const validateLogin = (body) => validateBody(loginSchema, body);

module.exports = { validateSignup, validateLogin };

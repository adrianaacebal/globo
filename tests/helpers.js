<<<<<<< HEAD
// Logs in as one of the demo users of seed.sql and returns the Authorization header value.
const request = require("supertest");
const app = require("../src/app");

const DEMO = {
  admin: { email: "admin@globo.com", password: "admin1234" },
  customer: { email: "alice@example.com", password: "alice1234" },
};

async function bearer(who = "admin") {
  const res = await request(app).post("/api/auth/login").send(DEMO[who]);
  if (res.status !== 200) throw new Error(`Could not log in as ${who}: ${res.status}`);
  return `Bearer ${res.body.token}`;
}

module.exports = { bearer, DEMO };
=======
// Shared by the test files: log in through the API and get the header with the token.
const request = require("supertest");
const app = require("../src/app");

// { Authorization: "Bearer <token>" } of a demo user (see seed.sql and README.md).
async function authHeader(email = "alice@example.com", password = "password123") {
  const res = await request(app).post("/api/auth/login").send({ email, password });
  if (res.status !== 200) throw new Error(`Login of ${email} failed: ${res.status}`);
  return { Authorization: `Bearer ${res.body.token}` };
}

module.exports = { authHeader };
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8

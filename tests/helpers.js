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

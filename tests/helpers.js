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

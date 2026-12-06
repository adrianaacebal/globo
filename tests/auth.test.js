// Part B: sign-up, login, tokens (401) and the authorization rules (403).
const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const db = require("../src/db/connection");
const { authHeader } = require("./helpers");

const fields = (res) => res.body.errors.map((e) => e.field);
const restaurant = { name: "Auth Test", brand: "sushita", area: "Centro", type: "sushi", delivery: true, lat: 40.4, lon: -3.7 };

describe("Sign-up", () => {
  test("POST /api/auth/signup -> 201 with token and user, password stored only as a bcrypt hash", async () => {
    const res = await request(app)
      .post("/api/auth/signup")
      .send({ name: "Nora", email: "Nora@Example.com", password: "secret12", role: "admin" });
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    // role "admin" in the body is ignored: every new account is a customer
    expect(res.body.user).toEqual({ id: expect.any(Number), name: "Nora", email: "nora@example.com", role: "customer" });
    expect(res.body.user).not.toHaveProperty("passwordHash");
    expect(res.body.discountCode).toMatch(/^GLOBO-/);

    const row = db.prepare("SELECT password_hash FROM users WHERE email = ?").get("nora@example.com");
    expect(row.password_hash).not.toBe("secret12");
    expect(row.password_hash).toMatch(/^\$2[aby]\$10\$/);
  });

  test("invalid fields -> 400 with one error per field", async () => {
    const res = await request(app).post("/api/auth/signup").send({ name: "", email: "not-an-email", password: "123" });
    expect(res.status).toBe(400);
    expect(fields(res)).toEqual(expect.arrayContaining(["name", "email", "password"]));
  });

  test("an email that already has an account -> 409", async () => {
    const res = await request(app).post("/api/auth/signup").send({ name: "Alice 2", email: "ALICE@example.com", password: "whatever1" });
    expect(res.status).toBe(409);
    expect(fields(res)).toEqual(["email"]);
  });
});

describe("Login", () => {
  test("right email and password -> 200 with a token signed with JWT_SECRET", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "alice@example.com", password: "password123" });
    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: 1, name: "Alice", email: "alice@example.com", role: "admin" });
    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(payload.sub).toBe("1");
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  test("wrong password and unknown email get the same 401", async () => {
    const wrong = await request(app).post("/api/auth/login").send({ email: "alice@example.com", password: "nope" });
    const unknown = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "nope" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  test("missing fields -> 400", async () => {
    const res = await request(app).post("/api/auth/login").send({});
    expect(res.status).toBe(400);
    expect(fields(res)).toEqual(expect.arrayContaining(["email", "password"]));
  });
});

describe("GET /api/auth/me (protected)", () => {
  test("with a token -> 200, the user without password", async () => {
    const res = await request(app).get("/api/auth/me").set(await authHeader("bob@example.com", "password456"));
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 2, name: "Bob", email: "bob@example.com", role: "customer" });
  });

  test("no token, a token signed with another secret, or an expired token -> 401", async () => {
    const forged = jwt.sign({ sub: "1", role: "admin" }, "not-the-secret");
    const expired = jwt.sign({ sub: "1", role: "admin" }, process.env.JWT_SECRET, { expiresIn: -10 });
    for (const headers of [{}, { Authorization: `Bearer ${forged}` }, { Authorization: `Bearer ${expired}` }, { Authorization: "Bearer abc" }]) {
      const res = await request(app).get("/api/auth/me").set(headers);
      expect(res.status).toBe(401);
    }
  });
});

describe("Authorization: only admins manage restaurants, dishes, riders, coupons and orders", () => {
  test("no login -> 401, customer -> 403, admin -> 201", async () => {
    expect((await request(app).post("/api/restaurants").send(restaurant)).status).toBe(401);
    const bob = await authHeader("bob@example.com", "password456");
    expect((await request(app).post("/api/restaurants").set(bob).send(restaurant)).status).toBe(403);
    expect((await request(app).delete("/api/dishes/1").set(bob)).status).toBe(403);
    const alice = await authHeader();
    expect((await request(app).post("/api/restaurants").set(alice).send(restaurant)).status).toBe(201);
  });

  test("reading stays public", async () => {
    expect((await request(app).get("/api/restaurants")).status).toBe(200);
    expect((await request(app).get("/api/dishes/stats")).status).toBe(200);
  });

  test("complaints can be sent without login, but only an admin changes them", async () => {
    const created = await request(app).post("/api/complaints").send({
      name: "Visitor", email: "v@example.com", brand: "sushita", type: "food", date: "2026-11-02", message: "The rice was cold.",
    });
    expect(created.status).toBe(201);
    const bob = await authHeader("bob@example.com", "password456");
    expect((await request(app).patch(created.headers.location).set(bob).send({ status: "resolved" })).status).toBe(403);
    expect((await request(app).patch(created.headers.location).set(await authHeader()).send({ status: "resolved" })).status).toBe(200);
  });
});

describe("Authorization: a review belongs to the user who wrote it", () => {
  test("the owner comes from the token, never from the body", async () => {
    const bob = await authHeader("bob@example.com", "password456");
    const res = await request(app)
      .post("/api/reviews")
      .set(bob)
      .send({ restaurantId: 3, author: "Someone Else", userId: 1, rating: 4, comment: "Nice place.", verified: false });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ author: "Bob", userId: 2 });
  });

  test("only the owner or an admin may change or delete it", async () => {
    const bob = await authHeader("bob@example.com", "password456");
    const ana = await authHeader("ana@example.com", "password789");
    const created = await request(app).post("/api/reviews").set(bob).send({ restaurantId: 3, rating: 5, comment: "Great!", verified: false });

    expect((await request(app).patch(created.headers.location).send({ rating: 1 })).status).toBe(401);
    expect((await request(app).patch(created.headers.location).set(ana).send({ rating: 1 })).status).toBe(403);
    expect((await request(app).delete(created.headers.location).set(ana)).status).toBe(403);

    const own = await request(app).patch(created.headers.location).set(bob).send({ rating: 4, author: "Hacker" });
    expect(own.status).toBe(200);
    expect(own.body).toMatchObject({ rating: 4, author: "Bob" });

    expect((await request(app).delete(created.headers.location).set(await authHeader())).status).toBe(204);
  });
});

describe("Options and checkout (Part C)", () => {
  test("GET /api/options gives every fixed list for the <select>s", async () => {
    const res = await request(app).get("/api/options");
    expect(res.status).toBe(200);
    expect(res.body.brands).toContainEqual({ value: "mcdonalds", label: "McDonald's" });
    expect(res.body.areas.map((o) => o.value)).toContain("Chamberí");
    expect(res.body.orderStatuses).toContainEqual({ value: "on-the-way", label: "On the way" });
  });

  test("the order history needs a login -> 401", async () => {
    expect((await request(app).get("/api/checkout/orders")).status).toBe(401);
  });

  test("check, price and confirm an order, then see it in the history", async () => {
    const ana = await authHeader("ana@example.com", "password789");
    const check = await request(app).post("/api/checkout/order").set(ana).send({ restaurant: "Telepizza", location: "chamberi", type: "delivery" });
    expect(check.status).toBe(201);
    const order = { restaurant: "Telepizza", location: "Chamberí", type: "delivery", travelMinutes: 10, items: [{ dish: "Cheese Pizza", quantity: 2 }] };
    const total = await request(app).post("/api/checkout/order/total").send(order);
    expect(total.body).toMatchObject({ subtotal: 14, deliveryFee: 0.7, total: 14.7 });
    expect((await request(app).post("/api/checkout/orders").set(ana).send({ ...order, password: "wrong", payment: "card" })).status).toBe(401);
    const placed = await request(app).post("/api/checkout/orders").set(ana).send({ ...order, password: "password789", payment: "card" });
    expect(placed.status).toBe(201);
    const history = await request(app).get("/api/checkout/orders").set(ana);
    expect(history.body[0]).toMatchObject({ id: placed.body.order.id, total: 14.7, items: [{ dish: "Cheese Pizza", quantity: 2 }] });
  });
});

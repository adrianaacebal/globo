<<<<<<< HEAD
// Part B: sign-up, login, 401 vs 403, ownership of reviews, and the web order flow.
const request = require("supertest");
const app = require("../src/app");
const models = require("../src/models");
const { bearer } = require("./helpers");

const restaurant = { name: "Telepizza Sol", brand: "telepizza", area: "Centro", type: "pizza", delivery: true, lat: 40.41, lon: -3.7 };

describe("POST /api/auth/signup", () => {
  test("201 + token; the password is stored only as a bcrypt hash", async () => {
    const res = await request(app).post("/api/auth/signup").send({ name: "Eva", email: "Eva@Example.com", password: "supersecret", role: "admin" });
    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.user).toMatchObject({ name: "Eva", email: "eva@example.com", role: "customer" }); // role from the body is ignored
    expect(res.body.user.discountCode).toMatch(/^GLOBO-/);
    expect(res.body.user.passwordHash).toBeUndefined();
    const stored = models.users.findByEmail("eva@example.com");
    expect(stored.passwordHash).not.toBe("supersecret");
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$10\$/);
  });

  test("400 with an error per field", async () => {
    const res = await request(app).post("/api/auth/signup").send({ name: "E", email: "nope", password: "123" });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field).sort()).toEqual(["email", "name", "password"]);
  });

  test("409 if the email already has an account", async () => {
    const res = await request(app).post("/api/auth/signup").send({ name: "Alice", email: "ALICE@example.com", password: "whatever123" });
    expect(res.status).toBe(409);
  });
});

describe("POST /api/auth/login and GET /api/auth/me", () => {
  test("200 + token, which /me accepts", async () => {
    const login = await request(app).post("/api/auth/login").send({ email: "alice@example.com", password: "alice1234" });
    expect(login.status).toBe(200);
    const me = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${login.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body).toMatchObject({ email: "alice@example.com", role: "customer" });
  });

  test("401 with a wrong password or an unknown email (same message)", async () => {
    const a = await request(app).post("/api/auth/login").send({ email: "alice@example.com", password: "wrong-pass" });
    const b = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "wrong-pass" });
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.error).toBe(b.body.error);
  });

  test("401 on /me without a token or with a forged one", async () => {
    expect((await request(app).get("/api/auth/me")).status).toBe(401);
    expect((await request(app).get("/api/auth/me").set("Authorization", "Bearer abc.def.ghi")).status).toBe(401);
  });
});

describe("Authorization: admin-only writes", () => {
  test("no token -> 401", async () => {
    expect((await request(app).post("/api/restaurants").send(restaurant)).status).toBe(401);
    expect((await request(app).delete("/api/dishes/1")).status).toBe(401);
    expect((await request(app).get("/api/coupons")).status).toBe(401);
  });

  test("customer -> 403", async () => {
    const alice = await bearer("customer");
    expect((await request(app).post("/api/restaurants").send(restaurant).set("Authorization", alice)).status).toBe(403);
    expect((await request(app).get("/api/messages").set("Authorization", alice)).status).toBe(403);
  });

  test("admin -> 201", async () => {
    const admin = await bearer("admin");
    expect((await request(app).post("/api/restaurants").send(restaurant).set("Authorization", admin)).status).toBe(201);
  });

  test("reading restaurants and dishes and sending a complaint stay public", async () => {
    expect((await request(app).get("/api/restaurants")).status).toBe(200);
    expect((await request(app).get("/api/dishes/stats")).status).toBe(200);
    const complaint = { name: "Eva", email: "eva@example.com", brand: "sushita", type: "food", date: "2026-11-01", message: "Cold rice, sadly." };
    expect((await request(app).post("/api/complaints").send(complaint)).status).toBe(201);
  });
});

describe("Authorization: reviews belong to their author", () => {
  const review = { restaurantId: 4, author: "Alice", rating: 4, comment: "Nice!", verified: true };

  test("the owner comes from the token, not the body, and a customer cannot self-verify", async () => {
    const alice = await bearer("customer");
    const res = await request(app).post("/api/reviews").send({ ...review, userId: 1 }).set("Authorization", alice);
    expect(res.status).toBe(201);
    expect(res.body.userId).toBe(2);
    expect(res.body.verified).toBe(false);
  });

  test("the owner can edit; someone else gets 403; an admin can delete", async () => {
    const alice = await bearer("customer");
    const signup = await request(app).post("/api/auth/signup").send({ name: "Bob", email: "bob2@example.com", password: "bobsecret1" });
    const bob = `Bearer ${signup.body.token}`;
    const created = await request(app).post("/api/reviews").send(review).set("Authorization", alice);
    const url = created.headers.location;

    expect((await request(app).patch(url).send({ rating: 5 }).set("Authorization", alice)).status).toBe(200);
    expect((await request(app).patch(url).send({ rating: 1 }).set("Authorization", bob)).status).toBe(403);
    expect((await request(app).delete(url).set("Authorization", bob)).status).toBe(403);
    expect((await request(app).delete(url).set("Authorization", await bearer("admin"))).status).toBe(204);
  });
});

describe("Database rules", () => {
  test("409 when deleting a restaurant that still has orders (ON DELETE RESTRICT)", async () => {
    const res = await request(app).delete("/api/restaurants/4").set("Authorization", await bearer("admin"));
    expect(res.status).toBe(409);
  });

  test("deleting a rider leaves its orders without a rider (ON DELETE SET NULL)", async () => {
    const admin = await bearer("admin");
    expect((await request(app).delete("/api/riders/1").set("Authorization", admin)).status).toBe(204);
    expect((await request(app).get("/api/orders/1").set("Authorization", admin)).body.riderId).toBeNull();
  });

  test("a search with SQL in it is just text", async () => {
    const res = await request(app).get("/api/restaurants").query({ search: "' OR 1=1 --" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
    expect((await request(app).get("/api/restaurants")).body.length).toBeGreaterThan(0);
  });

  test("search ignores case and accents and runs in SQL", async () => {
    const res = await request(app).get("/api/restaurants?search=CHAMBERI");
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((r) => r.area === "Chamberí")).toBe(true);
  });
});

describe("Web order flow /api/checkout", () => {
  test("401 without a token", async () => {
    expect((await request(app).get("/api/checkout/orders")).status).toBe(401);
  });

  test("validate -> total -> place with the welcome code -> it appears in the history", async () => {
    const alice = await bearer("customer");
    const start = await request(app).post("/api/checkout/validate").set("Authorization", alice).send({ restaurant: "McDonald's", location: "chamberi", type: "delivery" });
    expect(start.status).toBe(200);
    expect(start.body.order.restaurant).toBe("McDonald's Chamberí");

    const bad = await request(app).post("/api/checkout/validate").set("Authorization", alice).send({ restaurant: "McDonald's", location: "Paris", type: "delivery" });
    expect(bad.status).toBe(400);
    expect(bad.body.errors[0].field).toBe("location");

    const items = [{ dish: "Big Mac", quantity: 2 }];
    const total = await request(app).post("/api/checkout/total").set("Authorization", alice).send({ restaurant: "McDonald's", items, type: "delivery", travelMinutes: 10, discountCode: "GLOBO-A11CE5" });
    expect(total.body).toMatchObject({ subtotal: 12.4, deliveryFeePercent: 5, deliveryFee: 0.62, discount: 1.3, total: 11.72 });

    const wrongPass = await request(app).post("/api/checkout").set("Authorization", alice).send({ password: "nope", restaurant: "McDonald's", location: "Chamberí", type: "delivery", items, payment: "card" });
    expect(wrongPass.status).toBe(400);

    const placed = await request(app).post("/api/checkout").set("Authorization", alice).send({ password: "alice1234", restaurant: "McDonald's", location: "Chamberí", type: "delivery", items, payment: "card", travelMinutes: 10, discountCode: "GLOBO-A11CE5" });
    expect(placed.status).toBe(201);
    expect(placed.body.order.total).toBe(11.72);

    const history = await request(app).get("/api/checkout/orders").set("Authorization", alice);
    expect(history.body[0].items).toEqual([{ dish: "Big Mac", quantity: 2, unitPrice: 6.2 }]);
    // the welcome code can only be used once
    const again = await request(app).post("/api/checkout/total").set("Authorization", alice).send({ restaurant: "McDonald's", items, type: "delivery", discountCode: "GLOBO-A11CE5" });
    expect(again.body.discountError).toBeTruthy();
  });

  test("GET /api/menu and GET /api/options are public", async () => {
    const menu = await request(app).get("/api/menu?restaurant=telepizza");
    expect(menu.status).toBe(200);
    expect(menu.body.every((d) => d.brand === "telepizza")).toBe(true);
    const options = await request(app).get("/api/options");
    expect(options.body.brands).toContainEqual({ value: "mcdonalds", label: "McDonald's" });
    expect(options.body.areas.map((a) => a.value)).toContain("Chamberí");
=======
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
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  });
});

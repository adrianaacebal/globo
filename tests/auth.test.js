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
  });
});

// CRUD de riders, coupons, orders y reviews + filtros ?search= y ?delivery= del recurso principal
const request = require("supertest");
const app = require("../src/app");
<<<<<<< HEAD
const { bearer } = require("./helpers");

// Practice 2: writing (and reading the admin-only resources) needs a token. These tests check the
// CRUD contract, so they all run as the demo admin; tests/auth.test.js checks the 401/403 rules.
let auth;
beforeAll(async () => {
  auth = await bearer("admin");
=======
const { authHeader } = require("./helpers");

// Since Part B, creating, editing and deleting need a login: these tests act as the admin (Alice).
let admin;
beforeAll(async () => {
  admin = await authHeader();
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
});

const fields = (res) => res.body.errors.map((e) => e.field);

// Prueba el CRUD completo de un recurso: POST -> GET /:id -> PUT -> DELETE -> GET 404
function crudSuite(path, valid, replacement, invalid, invalidFields) {
  describe(`CRUD ${path}`, () => {
    test("GET list -> 200 array", async () => {
      const res = await request(app).get(path).set("Authorization", auth);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    test("GET /stats -> 200", async () => {
      const res = await request(app).get(`${path}/stats`).set("Authorization", auth);
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("total");
    });

    test("POST -> 201 + Location, then GET, PUT, DELETE", async () => {
<<<<<<< HEAD
      const created = await request(app).post(path).set("Authorization", auth).send({ ...valid, id: 999, unknown: "x" });
=======
      const created = await request(app).post(path).set(admin).send({ ...valid, id: 999, unknown: "x" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      expect(created.status).toBe(201);
      expect(created.body).not.toHaveProperty("unknown");
      expect(created.body.id).not.toBe(999);
      expect(created.headers.location).toBe(`${path}/${created.body.id}`);

      const read = await request(app).get(created.headers.location).set("Authorization", auth);
      expect(read.status).toBe(200);

<<<<<<< HEAD
      const replaced = await request(app).put(created.headers.location).set("Authorization", auth).send(replacement);
      expect(replaced.status).toBe(200);
      expect(replaced.body).toMatchObject(replacement);

      const removed = await request(app).delete(created.headers.location).set("Authorization", auth);
=======
      const replaced = await request(app).put(created.headers.location).set(admin).send(replacement);
      expect(replaced.status).toBe(200);
      expect(replaced.body).toMatchObject(replacement);

      const removed = await request(app).delete(created.headers.location).set(admin);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      expect(removed.status).toBe(204);
      expect((await request(app).get(created.headers.location).set("Authorization", auth)).status).toBe(404);
    });

    test("POST invalid -> 400 with every error at once", async () => {
<<<<<<< HEAD
      const res = await request(app).post(path).set("Authorization", auth).send(invalid);
=======
      const res = await request(app).post(path).set(admin).send(invalid);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      expect(res.status).toBe(400);
      expect(fields(res)).toEqual(expect.arrayContaining(invalidFields));
    });

    test("PUT / DELETE an id that does not exist -> 404", async () => {
<<<<<<< HEAD
      expect((await request(app).put(`${path}/9999`).set("Authorization", auth).send(valid)).status).toBe(404);
      expect((await request(app).delete(`${path}/9999`).set("Authorization", auth)).status).toBe(404);
=======
      expect((await request(app).put(`${path}/9999`).set(admin).send(valid)).status).toBe(404);
      expect((await request(app).delete(`${path}/9999`).set(admin)).status).toBe(404);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    });
  });
}

crudSuite(
  "/api/riders",
  { name: "Test Rider", vehicle: "bike", area: "Centro", available: true, rating: 4.5 },
  { name: "Test Rider", vehicle: "car", area: "Retiro", available: false, rating: 3 },
  { name: "", vehicle: "plane", available: "yes", rating: 9 },
  ["name", "vehicle", "area", "available", "rating"]
);

crudSuite(
  "/api/coupons",
  { code: "test10", percent: 10, active: true, orderType: "all" },
  { code: "TEST10", percent: 25, active: false, orderType: "pickup" },
  { code: "x", percent: 150, active: "no", orderType: "always" },
  ["code", "percent", "active", "orderType"]
);

crudSuite(
  "/api/orders",
  { customer: "Test Customer", restaurantId: 1, riderId: 2, type: "delivery", status: "pending", total: 12.5, paid: false },
  { customer: "Test Customer", restaurantId: 2, riderId: null, type: "pickup", status: "delivered", total: 20, paid: true },
  { customer: "", restaurantId: "abc", type: "boat", status: "lost", total: -1, paid: 1 },
  ["customer", "restaurantId", "type", "status", "total", "paid"]
);

crudSuite(
  "/api/reviews",
  // Since Part B the author is the logged-in user (Alice), never the "author" of the body.
  { restaurantId: 4, rating: 4, comment: "Very good burgers.", verified: false },
  { restaurantId: 5, rating: 2, comment: "Changed my mind.", verified: true },
  { restaurantId: 0, rating: 6, comment: "no", verified: "true" },
  ["restaurantId", "rating", "comment", "verified"]
);

describe("Relations and duplicates", () => {
  test("a review for a restaurant that does not exist -> 400", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/reviews").set("Authorization", auth).send({
=======
    const res = await request(app).post("/api/reviews").set(admin).send({
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      restaurantId: 9999, author: "Zoe", rating: 5, comment: "Great!", verified: false,
    });
    expect(res.status).toBe(400);
    expect(fields(res)).toContain("restaurantId");
  });

  test("an order for a restaurant that does not exist -> 400", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/orders").set("Authorization", auth).send({
=======
    const res = await request(app).post("/api/orders").set(admin).send({
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
      customer: "Zoe", restaurantId: 9999, riderId: null, type: "pickup", status: "pending", total: 5, paid: false,
    });
    expect(res.status).toBe(400);
    expect(fields(res)).toContain("restaurantId");
  });

  test("a coupon code that already exists -> 409", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/coupons").set("Authorization", auth).send({ code: "globo20", percent: 5, active: true, orderType: "all" });
=======
    const res = await request(app).post("/api/coupons").set(admin).send({ code: "globo20", percent: 5, active: true, orderType: "all" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(409);
  });
});

describe("Filtered endpoint on the main resource (restaurants)", () => {
  test("?search= is case-insensitive and combines with ?delivery=", async () => {
    const res = await request(app).get("/api/restaurants?search=MONTECARMELO&delivery=false").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((r) => r.area === "Fuencarral" && r.delivery === false)).toBe(true);
  });

  test("no matches -> 200 with an empty array", async () => {
    const res = await request(app).get("/api/restaurants?search=zzzz").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("a non-boolean flag -> 400 with the errors array", async () => {
    const res = await request(app).get("/api/restaurants?delivery=maybe").set("Authorization", auth);
    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual([{ field: "delivery", message: "delivery must be true or false" }]);
  });

  test("/stats is computed on every request", async () => {
    const res = await request(app).get("/api/restaurants/stats?delivery=true").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(res.body.withDelivery);
  });
});

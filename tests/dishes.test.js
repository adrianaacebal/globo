// CRUD /api/dishes tested in-process with supertest (no server to start).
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

// Los 400 traen { errors: [ { field, message } ] }: nos quedamos con los nombres de los campos
const fields = (res) => res.body.errors.map((e) => e.field);

const valid = { name: "Veggie Wrap", brand: "honestgreens", category: "main", price: 9.5 };

describe("GET /api/dishes", () => {
  test("200 + array of dishes", async () => {
    const res = await request(app).get("/api/dishes").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test("400 if minPrice > maxPrice", async () => {
    const res = await request(app).get("/api/dishes?minPrice=10&maxPrice=5").set("Authorization", auth);
    expect(res.status).toBe(400);
  });
});

describe("GET /api/dishes/:id", () => {
  test("200 + the one dish", async () => {
    const res = await request(app).get("/api/dishes/1").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
  });

  test("404 if no dish has that id", async () => {
    const res = await request(app).get("/api/dishes/9999").set("Authorization", auth);
    expect(res.status).toBe(404);
  });
});

describe("POST /api/dishes", () => {
  test("201 + Location header + created dish", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/dishes").set("Authorization", auth).send(valid);
=======
    const res = await request(app).post("/api/dishes").set(admin).send(valid);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(valid);
    expect(res.headers.location).toBe(`/api/dishes/${res.body.id}`);
  });

  test("409 if the brand already has a dish with that name", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/dishes").set("Authorization", auth).send(valid); // created in the test above
=======
    const res = await request(app).post("/api/dishes").set(admin).send(valid); // created in the test above
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(409);
  });

  test("400 if price is not a number", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/dishes").set("Authorization", auth).send({ ...valid, price: "free" });
=======
    const res = await request(app).post("/api/dishes").set(admin).send({ ...valid, price: "free" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(400);
    expect(fields(res)).toContain("price");
  });
});

describe("PUT /api/dishes/:id", () => {
  test("200 + the fully-replaced dish", async () => {
    const replacement = { ...valid, name: "Replaced Dish" };
<<<<<<< HEAD
    const res = await request(app).put("/api/dishes/2").set("Authorization", auth).send(replacement);
=======
    const res = await request(app).put("/api/dishes/2").set(admin).send(replacement);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 2, ...replacement });
  });

  test("400 if a field is missing", async () => {
<<<<<<< HEAD
    const res = await request(app).put("/api/dishes/2").set("Authorization", auth).send({ name: "Only name" });
=======
    const res = await request(app).put("/api/dishes/2").set(admin).send({ name: "Only name" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(400);
  });

  test("404 if not found", async () => {
<<<<<<< HEAD
    const res = await request(app).put("/api/dishes/9999").set("Authorization", auth).send(valid);
=======
    const res = await request(app).put("/api/dishes/9999").set(admin).send(valid);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(404);
  });
});

describe("DELETE /api/dishes/:id", () => {
  test("204 with empty body, then 404", async () => {
<<<<<<< HEAD
    const created = await request(app).post("/api/dishes").set("Authorization", auth).send({ ...valid, name: "To Delete" });
    expect(created.status).toBe(201);
    const res = await request(app).delete(created.headers.location).set("Authorization", auth);
=======
    const created = await request(app).post("/api/dishes").set(admin).send({ ...valid, name: "To Delete" });
    expect(created.status).toBe(201);
    const res = await request(app).delete(created.headers.location).set(admin);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(204);
    expect(res.text).toBe("");
    expect((await request(app).get(created.headers.location).set("Authorization", auth)).status).toBe(404);
  });

  test("404 if no dish has that id", async () => {
<<<<<<< HEAD
    const res = await request(app).delete("/api/dishes/9999").set("Authorization", auth);
=======
    const res = await request(app).delete("/api/dishes/9999").set(admin);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(404);
  });
});

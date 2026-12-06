// CRUD /api/complaints tested in-process with supertest (no server to start).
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

const valid = {
  name: "Eva Test",
  email: "eva@example.com",
  brand: "telepizza",
  type: "food",
  date: "2026-11-01",
  message: "The pizza had far too much salt.",
};

describe("GET /api/complaints", () => {
  test("200 + array of complaints", async () => {
    const res = await request(app).get("/api/complaints").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });

  test("filters by status", async () => {
    const res = await request(app).get("/api/complaints?status=open").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.every((c) => c.status === "open")).toBe(true);
  });

  test("400 on an invalid filter", async () => {
    const res = await request(app).get("/api/complaints?status=closed").set("Authorization", auth);
    expect(res.status).toBe(400);
    expect(fields(res)).toContain("status");
  });

  test("stats count by status", async () => {
    const res = await request(app).get("/api/complaints/stats").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body).toHaveProperty("byStatus");
  });
});

describe("POST /api/complaints", () => {
  test("201 + Location + status defaults to open + email lowercased", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/complaints").set("Authorization", auth).send({ ...valid, email: "EVA@Example.com", id: 99, extra: 1 });
=======
    const res = await request(app).post("/api/complaints").set(admin).send({ ...valid, email: "EVA@Example.com", id: 99, extra: 1 });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ ...valid, status: "open" });
    expect(res.body.id).not.toBe(99);
    expect(res.body).not.toHaveProperty("extra");
    expect(res.headers.location).toBe(`/api/complaints/${res.body.id}`);
  });

  test("400 with every error at once", async () => {
<<<<<<< HEAD
    const res = await request(app).post("/api/complaints").set("Authorization", auth).send({ email: "nope", date: "2999-01-01" });
=======
    const res = await request(app).post("/api/complaints").set(admin).send({ email: "nope", date: "2999-01-01" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(400);
    expect(fields(res)).toEqual(
      expect.arrayContaining(["name", "email", "brand", "type", "date", "message"])
    );
    expect(res.body.errors.find((e) => e.field === "date").message).toMatch(/future/);
  });
});

describe("GET / PUT / PATCH / DELETE /api/complaints/:id", () => {
  test("GET 200, 404 and 400", async () => {
    expect((await request(app).get("/api/complaints/1").set("Authorization", auth)).status).toBe(200);
    expect((await request(app).get("/api/complaints/9999").set("Authorization", auth)).status).toBe(404);
    expect((await request(app).get("/api/complaints/abc").set("Authorization", auth)).status).toBe(400);
  });

  test("PUT replaces the complaint and keeps createdAt", async () => {
<<<<<<< HEAD
    const before = (await request(app).get("/api/complaints/2").set("Authorization", auth)).body;
    const res = await request(app).put("/api/complaints/2").set("Authorization", auth).send({ ...valid, status: "resolved" });
=======
    const before = (await request(app).get("/api/complaints/2")).body;
    const res = await request(app).put("/api/complaints/2").set(admin).send({ ...valid, status: "resolved" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 2, ...valid, status: "resolved", createdAt: before.createdAt });
  });

  test("PATCH changes only the status", async () => {
<<<<<<< HEAD
    const before = (await request(app).get("/api/complaints/3").set("Authorization", auth)).body;
    const res = await request(app).patch("/api/complaints/3").set("Authorization", auth).send({ status: "in progress" });
=======
    const before = (await request(app).get("/api/complaints/3")).body;
    const res = await request(app).patch("/api/complaints/3").set(admin).send({ status: "in progress" });
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...before, status: "in progress" });
  });

  test("DELETE 204 then 404", async () => {
<<<<<<< HEAD
    const created = await request(app).post("/api/complaints").set("Authorization", auth).send(valid);
    expect((await request(app).delete(created.headers.location).set("Authorization", auth)).status).toBe(204);
    expect((await request(app).get(created.headers.location).set("Authorization", auth)).status).toBe(404);
=======
    const created = await request(app).post("/api/complaints").set(admin).send(valid);
    expect((await request(app).delete(created.headers.location).set(admin)).status).toBe(204);
    expect((await request(app).get(created.headers.location)).status).toBe(404);
>>>>>>> a52d22ed40665fb96e5fd5e28a14ea225bce99a8
  });
});

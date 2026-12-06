// CRUD /api/messages tested in-process with supertest (no server to start).
const request = require("supertest");
const app = require("../src/app");
const { bearer } = require("./helpers");

// Practice 2: writing (and reading the admin-only resources) needs a token. These tests check the
// CRUD contract, so they all run as the demo admin; tests/auth.test.js checks the 401/403 rules.
let auth;
beforeAll(async () => {
  auth = await bearer("admin");
});

const fields = (res) => res.body.errors.map((e) => e.field);

const valid = {
  name: "Leo Test",
  email: "leo@example.com",
  subject: "account",
  message: "How do I change my password?",
};

describe("GET /api/messages", () => {
  test("200 + array, filtered by subject", async () => {
    const res = await request(app).get("/api/messages?subject=account").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body.every((m) => m.subject === "account")).toBe(true);
  });

  test("search looks in the text", async () => {
    const res = await request(app).get("/api/messages?search=retiro").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });

  test("400 on an invalid filter", async () => {
    const res = await request(app).get("/api/messages?subject=spam").set("Authorization", auth);
    expect(res.status).toBe(400);
    expect(fields(res)).toContain("subject");
  });

  test("stats", async () => {
    const res = await request(app).get("/api/messages/stats").set("Authorization", auth);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("bySubject");
  });
});

describe("POST /api/messages", () => {
  test("201 + status defaults to new", async () => {
    const res = await request(app).post("/api/messages").set("Authorization", auth).send(valid);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ ...valid, status: "new" });
    expect(res.headers.location).toBe(`/api/messages/${res.body.id}`);
  });

  test("400 with every error at once", async () => {
    const res = await request(app).post("/api/messages").set("Authorization", auth).send({ message: "short" });
    expect(res.status).toBe(400);
    expect(fields(res)).toEqual(expect.arrayContaining(["name", "email", "subject", "message"]));
  });
});

describe("GET / PUT / PATCH / DELETE /api/messages/:id", () => {
  test("GET 200 and 404", async () => {
    expect((await request(app).get("/api/messages/1").set("Authorization", auth)).status).toBe(200);
    expect((await request(app).get("/api/messages/9999").set("Authorization", auth)).status).toBe(404);
  });

  test("PUT 200 and 404", async () => {
    const res = await request(app).put("/api/messages/1").set("Authorization", auth).send({ ...valid, status: "answered" });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 1, ...valid, status: "answered" });
    expect((await request(app).put("/api/messages/9999").set("Authorization", auth).send(valid)).status).toBe(404);
  });

  test("PATCH 400 if the body has no known field", async () => {
    const res = await request(app).patch("/api/messages/2").set("Authorization", auth).send({ foo: "bar" });
    expect(res.status).toBe(400);
  });

  test("DELETE 204 then 404", async () => {
    const created = await request(app).post("/api/messages").set("Authorization", auth).send(valid);
    expect((await request(app).delete(created.headers.location).set("Authorization", auth)).status).toBe(204);
    expect((await request(app).delete(created.headers.location).set("Authorization", auth)).status).toBe(404);
  });
});

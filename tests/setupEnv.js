// Runs before every test file (package.json -> jest.setupFiles).
// The tests use a database in memory: src/db/connection.js builds it from the
// migrations and seed.sql, so every test file starts from the same fresh data
// and never touches app.db.
process.env.DATABASE_FILE = ":memory:";

// The real secret lives in .env (never committed); the tests sign their tokens with this one.
process.env.JWT_SECRET = "jest-only-secret-not-used-anywhere-else";

// Runs before every test file (jest "setupFiles"). Each test file gets its own fresh
// in-memory database: db/connection.js migrates and seeds it when DATABASE_FILE is ":memory:".
process.env.NODE_ENV = "test";
process.env.DATABASE_FILE = ":memory:";
process.env.JWT_SECRET = "test-only-secret-not-used-anywhere-else";

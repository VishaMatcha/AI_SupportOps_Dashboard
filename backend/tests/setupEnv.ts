process.env.NODE_ENV = "test";
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? "postgresql://supportops:supportops@localhost:5432/supportops";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "test-secret-with-enough-length";
process.env.AI_PROVIDER = process.env.AI_PROVIDER ?? "mock";

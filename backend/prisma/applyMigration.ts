import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const run = async () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required to apply the local migration.");
  }

  const migrationPath = path.resolve(
    process.cwd(),
    "prisma",
    "migrations",
    "20260707193000_init",
    "migration.sql",
  );
  const sql = fs.readFileSync(migrationPath, "utf8");
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL
  });

  try {
    await pool.query(sql);
    console.log("Applied local SQL migration.");
  } finally {
    await pool.end();
  }
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

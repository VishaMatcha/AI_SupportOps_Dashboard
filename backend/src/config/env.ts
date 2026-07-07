import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(16).default("local-development-secret-change-before-production"),
  JWT_EXPIRES_IN: z.string().default("7d"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  AI_PROVIDER: z.enum(["mock", "openai-compatible"]).default("mock"),
  OPENAI_COMPATIBLE_BASE_URL: z.string().url().default("https://api.openai.com/v1"),
  OPENAI_COMPATIBLE_API_KEY: z.string().optional(),
  OPENAI_COMPATIBLE_CHAT_MODEL: z.string().default("gpt-4o-mini"),
  OPENAI_COMPATIBLE_EMBEDDING_MODEL: z.string().default("text-embedding-3-small"),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(1_048_576),
  RAG_TOP_K: z.coerce.number().int().positive().default(5),
  RAG_MIN_SIMILARITY: z.coerce.number().min(-1).max(1).default(0.15)
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.flatten().fieldErrors;
  throw new Error(`Invalid environment variables: ${JSON.stringify(details)}`);
}

export const env = parsed.data;

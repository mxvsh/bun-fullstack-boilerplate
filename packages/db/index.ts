import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";
import * as schema from "./schema";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Use DATABASE_PATH env var or fall back to a local dev database
const dbPath = process.env.DATABASE_PATH || resolve(__dirname, "../data/loop.db");

const sqlite = new Database(dbPath, { create: true });

// WAL mode for better concurrent read performance
sqlite.run("PRAGMA journal_mode = WAL;");
sqlite.run("PRAGMA foreign_keys = ON;");

export const db = drizzle(sqlite, { schema });

// Run migrations automatically in production
if (process.env.NODE_ENV === "production") {
  migrate(db, { migrationsFolder: resolve(__dirname, "../migrations") });
}

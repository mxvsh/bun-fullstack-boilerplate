import { defineConfig } from "drizzle-kit";

// Root-level drizzle config that delegates to packages/db
// Run: bun run db:push or bun run db:generate
export default defineConfig({
  out: "./packages/db/migrations",
  schema: "./packages/db/src/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: process.env.DATABASE_PATH || "./packages/db/data/loop.db",
  },
});

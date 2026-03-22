import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { username } from "better-auth/plugins";
import { count } from "drizzle-orm";
import { db } from "@loop/db";
import * as schema from "@loop/db/schema";
import { env } from "./env";

/**
 * better-auth configuration.
 *
 * - Email+password is always enabled (username acts as the login identifier;
 *   emails are synthetic: `<username>@loop.local`)
 * - Username plugin adds the `username` field to the user table
 * - databaseHooks.user.create.before enforces DEFAULT_MAX_USER_SIGNUP
 * - cookieCache only enabled in production to avoid stale sessions in dev
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),
  emailAndPassword: { enabled: true },
  plugins: [username()],
  trustedOrigins: ["http://localhost:5173"],
  databaseHooks: {
    user: {
      create: {
        before: async () => {
          const result = await db.select({ count: count() }).from(schema.user);
          const userCount = result[0]?.count ?? 0;
          if (userCount >= env.DEFAULT_MAX_USER_SIGNUP) {
            throw new Error("Registration is closed");
          }
        },
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    cookieCache: {
      enabled: env.NODE_ENV === "production",
      maxAge: 60 * 5,
    },
  },
});

export type Auth = typeof auth;

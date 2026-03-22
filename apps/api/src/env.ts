import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  DATABASE_PATH: z.string().optional(),

  // Better Auth
  BETTER_AUTH_SECRET: z.string().optional(),
  BETTER_AUTH_URL: z.string().optional(),

  // Limits applied to new users
  DEFAULT_MAX_USER_SIGNUP: z.coerce.number().int().positive().default(1),
  DEFAULT_MAX_WEBSITES: z.coerce.number().int().min(0).default(0), // 0 = unlimited
  DEFAULT_MAX_CONNECTIONS: z.coerce.number().int().positive().default(1000),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

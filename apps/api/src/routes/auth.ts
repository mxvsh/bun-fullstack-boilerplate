import { Hono } from "hono";
import { count, eq } from "drizzle-orm";
import { db } from "@loop/db";
import { user, account } from "@loop/db/schema";
import { auth } from "@/auth";
import { env } from "@/env";
import { getSessionFromRequest } from "@/middleware/auth";
import { setUserMetadata } from "../limits";

/**
 * In-memory OTP store for password resets.
 * Format: username → { otp, expires }
 *
 * In production with multiple instances you'd want a shared store (Redis, etc).
 * For single-instance self-hosted use this is fine — the OTP is printed to the
 * server console so the admin can retrieve it.
 */
const otpStore = new Map<string, { otp: string; expires: number }>();

async function getUserCount() {
  const result = await db.select({ count: count() }).from(user);
  return result[0]?.count ?? 0;
}

export const authRoutes = new Hono()

  /**
   * GET /api/meta
   * Public endpoint. Returns runtime configuration for the frontend:
   * - cloud: whether cloud/OAuth mode is active
   * - providers: list of enabled OAuth provider IDs
   * - registrationOpen: whether new accounts can be created
   * - analytics: optional analytics script config
   */
  .get("/meta", async (c) => {
    // Cloud mode / OAuth providers are not enabled in the base template.
    // Add your own provider config here if needed.
    const providers: string[] = [];

    const userCount = await getUserCount();
    const registrationOpen = userCount < env.DEFAULT_MAX_USER_SIGNUP;

    return c.json({
      cloud: false,
      providers,
      registrationOpen,
      analytics: {
        umami: null,
      },
    });
  })

  /**
   * GET /api/status
   * Returns whether first-time setup is needed and the current session user.
   */
  .get("/status", async (c) => {
    const userCount = await getUserCount();
    const session = await getSessionFromRequest(c.req.raw);

    return c.json({
      needsSetup: userCount === 0,
      authenticated: !!session,
      user: session
        ? {
            id: session.user.id,
            username: session.user.username ?? session.user.name,
          }
        : null,
    });
  })

  /**
   * POST /api/setup
   * Creates the first admin account. Blocked once DEFAULT_MAX_USER_SIGNUP is reached.
   */
  .post("/setup", async (c) => {
    const userCount = await getUserCount();
    if (userCount >= env.DEFAULT_MAX_USER_SIGNUP) {
      return c.json({ error: "Max user limit reached" }, 400);
    }

    const { username, password } = await c.req.json();
    if (!username || !password || password.length < 6) {
      return c.json(
        { error: "Username and password (min 6 chars) required" },
        400
      );
    }

    try {
      const res = await auth.api.signUpEmail({
        asResponse: true,
        body: {
          email: `${username}@loop.local`,
          password,
          name: username,
          username,
        },
        headers: c.req.raw.headers,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return c.json({ error: (body as any).message ?? "Setup failed" }, 400);
      }

      const setCookie = res.headers.get("set-cookie");
      if (setCookie) c.header("set-cookie", setCookie);

      const data = await res.json();
      const userId = data.user?.id;

      // Stamp default limits onto the new user's metadata
      if (userId) {
        await setUserMetadata(userId, { maxItems: env.DEFAULT_MAX_WEBSITES });
      }

      return c.json({ ok: true, user: { id: userId, username } });
    } catch (err: any) {
      const message = err?.body?.message ?? err?.message ?? "Setup failed";
      return c.json({ error: message }, 400);
    }
  })

  /**
   * POST /api/login
   * Username + password sign in.
   */
  .post("/login", async (c) => {
    const { username, password } = await c.req.json();

    try {
      const res = await auth.api.signInEmail({
        asResponse: true,
        body: { email: `${username}@loop.local`, password },
        headers: c.req.raw.headers,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        return c.json(
          { error: (body as any).message ?? "Invalid credentials" },
          401
        );
      }

      const setCookie = res.headers.get("set-cookie");
      if (setCookie) c.header("set-cookie", setCookie);

      const data = await res.json();
      return c.json({ ok: true, user: { id: data.user?.id, username } });
    } catch (err: any) {
      const message =
        err?.body?.message ?? err?.message ?? "Invalid credentials";
      return c.json({ error: message }, 401);
    }
  })

  /**
   * POST /api/logout
   */
  .post("/logout", async (c) => {
    await auth.api.signOut({ headers: c.req.raw.headers });
    return c.json({ ok: true });
  })

  /**
   * POST /api/change-password
   * Changes the current user's password. Requires an active session.
   */
  .post("/change-password", async (c) => {
    const { currentPassword, newPassword } = await c.req.json();
    if (!newPassword || newPassword.length < 6) {
      return c.json({ error: "Password must be at least 6 characters" }, 400);
    }

    const res = await auth.api.changePassword({
      asResponse: true,
      body: { currentPassword, newPassword, revokeOtherSessions: false },
      headers: c.req.raw.headers,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return c.json(
        { error: (body as any).message ?? "Failed to change password" },
        res.status as any
      );
    }

    return c.json({ ok: true });
  })

  /**
   * POST /api/forgot-password
   * Generates a 6-digit OTP and prints it to the server console.
   * The admin reads it from the terminal and passes it to /api/reset-password.
   */
  .post("/forgot-password", async (c) => {
    const { username } = await c.req.json();
    const found = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.username, username))
      .limit(1);

    if (!found.length) return c.json({ error: "User not found" }, 404);

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(username, { otp, expires: Date.now() + 10 * 60 * 1000 });

    // Print to console — in self-hosted mode the admin can see this
    console.log(`\n[Loop] Password reset OTP for "${username}": ${otp}\n`);

    return c.json({ ok: true });
  })

  /**
   * POST /api/reset-password
   * Validates the OTP and sets the new password.
   */
  .post("/reset-password", async (c) => {
    const { username, otp, newPassword } = await c.req.json();
    if (!newPassword || newPassword.length < 6) {
      return c.json({ error: "Password must be at least 6 characters" }, 400);
    }

    const stored = otpStore.get(username);
    if (!stored || stored.otp !== otp || Date.now() > stored.expires) {
      return c.json({ error: "Invalid or expired OTP" }, 400);
    }

    const found = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.username, username))
      .limit(1);

    if (!found.length) return c.json({ error: "User not found" }, 404);

    const hash = await Bun.password.hash(newPassword, "argon2id");
    await db
      .update(account)
      .set({ password: hash })
      .where(eq(account.userId, found[0]!.id));

    otpStore.delete(username);
    return c.json({ ok: true });
  });

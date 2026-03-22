import { createMiddleware } from "hono/factory";
import { auth } from "@/auth";
import type { Variables } from "@/types";

/** Extract and validate the session from an incoming request's cookies. */
export async function getSessionFromRequest(req: Request) {
  return auth.api.getSession({ headers: req.headers });
}

/**
 * Middleware that rejects unauthenticated requests with 401.
 * On success, sets `c.var.user` to `{ id, username }`.
 */
export const requireAuth = createMiddleware<{ Variables: Variables }>(async (c, next) => {
  const session = await getSessionFromRequest(c.req.raw);

  if (!session) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  c.set("user", {
    id: session.user.id,
    username: session.user.username ?? session.user.name,
  });

  await next();
});

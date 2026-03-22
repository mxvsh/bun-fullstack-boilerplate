import { Hono } from "hono";
import { env } from "./env";
import { auth } from "./auth";
import { authRoutes } from "./src/routes/auth";
import { sampleRoutes } from "./src/routes/sample";

// ─── Hono app ─────────────────────────────────────────────────────────────────

const app = new Hono();

// better-auth handles all /api/auth/* routes automatically (sign-in, sign-up,
// session refresh, CSRF, etc.). Our custom auth routes live at /api/* below.
app.on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw));

// Custom API routes
app.route("/api", authRoutes);
app.route("/api", sampleRoutes);

// ─── Bun server ───────────────────────────────────────────────────────────────

const server = Bun.serve({
  port: env.PORT,
  fetch(req) {
    return app.fetch(req);
  },
});

console.log(`API server running at ${server.url}`);

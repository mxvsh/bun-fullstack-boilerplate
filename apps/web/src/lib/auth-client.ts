import { createAuthClient } from "better-auth/client";
import { usernameClient } from "better-auth/client/plugins";

/**
 * better-auth browser client.
 * Used for OAuth social sign-in flows (if enabled) and session utilities.
 * For username/password auth the app uses the custom /api/login endpoint instead.
 */
export const authClient = createAuthClient({
  baseURL: window.location.origin,
  plugins: [usernameClient()],
});

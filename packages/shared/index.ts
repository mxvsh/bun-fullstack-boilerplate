// ─── Shared types used by both apps/api and apps/web ─────────────────────────
// Keep this file free of server-only imports (no bun:*, no node:*, no drizzle).

export interface User {
  id: string;
  username: string;
}

export interface Item {
  id: string;
  name: string;
  description: string;
  userId: string;
  createdAt: string;
}

export interface MetaResponse {
  cloud: boolean;
  providers: string[];
  registrationOpen: boolean;
  analytics: {
    umami: { url: string; websiteId: string } | null;
  };
}

export interface StatusResponse {
  needsSetup: boolean;
  authenticated: boolean;
  user: User | null;
}

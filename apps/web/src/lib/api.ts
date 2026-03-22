import type { User, Item, MetaResponse, StatusResponse } from "@loop/shared";

// Re-export shared types so callers can import from a single place
export type { User, Item, MetaResponse, StatusResponse };

/**
 * Base fetch wrapper.
 * - Always sends/receives JSON
 * - Throws a typed Error with the server's `error` message on non-2xx responses
 */
async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as any).error || `Request failed: ${res.status}`);
  }

  return res.json();
}

export const api = {
  // ── Meta & status ────────────────────────────────────────────────────────
  getMeta: () => request<MetaResponse>("/api/meta"),
  getStatus: () => request<StatusResponse>("/api/status"),

  // ── Auth ─────────────────────────────────────────────────────────────────
  setup: (username: string, password: string) =>
    request<{ ok: boolean; user: User }>("/api/setup", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  login: (username: string, password: string) =>
    request<{ ok: boolean; user: User }>("/api/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  logout: () => request<{ ok: boolean }>("/api/logout", { method: "POST" }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>("/api/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),

  forgotPassword: (username: string) =>
    request<{ ok: boolean }>("/api/forgot-password", {
      method: "POST",
      body: JSON.stringify({ username }),
    }),

  resetPassword: (username: string, otp: string, newPassword: string) =>
    request<{ ok: boolean }>("/api/reset-password", {
      method: "POST",
      body: JSON.stringify({ username, otp, newPassword }),
    }),

  // ── Items (sample entity) ────────────────────────────────────────────────
  getItems: () => request<Item[]>("/api/items"),

  createItem: (name: string, description?: string) =>
    request<Item>("/api/items", {
      method: "POST",
      body: JSON.stringify({ name, description }),
    }),

  deleteItem: (id: string) =>
    request<{ ok: boolean }>(`/api/items/${id}`, { method: "DELETE" }),
};

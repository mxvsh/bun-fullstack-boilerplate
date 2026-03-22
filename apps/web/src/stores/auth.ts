import { create } from "zustand";
import { api, type User } from "@/lib/api";

interface AuthState {
  user: User | null;
  /** True when no admin account exists yet (first-run setup required). */
  needsSetup: boolean;
  /** True once the initial /api/status check has completed. */
  checked: boolean;
  /** Whether cloud/OAuth mode is active (from /api/meta). */
  cloud: boolean;
  /** Enabled OAuth provider IDs (e.g. ["github", "google"]). */
  providers: string[];
  /** Whether new registrations are currently allowed. */
  registrationOpen: boolean;

  /** Fetch both /api/status and /api/meta in parallel and hydrate the store. */
  check: () => Promise<void>;
  setUser: (user: User) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  needsSetup: false,
  checked: false,
  cloud: false,
  providers: [],
  registrationOpen: true,

  check: async () => {
    const [status, meta] = await Promise.all([
      api.getStatus(),
      api.getMeta(),
    ]);
    set({
      user: status.user,
      needsSetup: status.needsSetup,
      checked: true,
      cloud: meta.cloud,
      providers: meta.providers,
      registrationOpen: meta.registrationOpen,
    });
  },

  setUser: (user) => set({ user, needsSetup: false }),

  logout: async () => {
    await api.logout();
    set({ user: null });
  },
}));

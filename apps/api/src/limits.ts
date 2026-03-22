import { eq } from "drizzle-orm";
import { db } from "@loop/db";
import { user } from "@loop/db/schema";
import { env } from "./env";

export interface UserLimits {
  /** Maximum items this user can create. 0 = unlimited. */
  maxItems: number;
}

/** Default limits for newly created users. */
export function defaultLimits(): UserLimits {
  return { maxItems: env.DEFAULT_MAX_WEBSITES };
}

/** Read per-user limits from their metadata, falling back to defaults. */
export async function getUserLimits(userId: string): Promise<UserLimits> {
  const found = await db
    .select({ metadata: user.metadata })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  const meta = found[0]?.metadata as any;
  const defaults = defaultLimits();

  return {
    maxItems: meta?.maxItems ?? defaults.maxItems,
  };
}

/** Merge new fields into a user's metadata JSON column. */
export async function setUserMetadata(
  userId: string,
  data: Record<string, unknown>
) {
  const found = await db
    .select({ metadata: user.metadata })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  const existing = (found[0]?.metadata as Record<string, unknown>) ?? {};
  await db
    .update(user)
    .set({ metadata: { ...existing, ...data } })
    .where(eq(user.id, userId));
}

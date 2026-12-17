import { db } from "./db";

export type RateLimitResult = { allowed: boolean; remaining: number; unavailable?: boolean };

/**
 * Fixed-window counter stored in PostgreSQL so it survives restarts and works
 * across server instances. The upsert is atomic: concurrent requests cannot
 * read the same count twice.
 */
export async function consumeRateLimit(key: string, limit: number, windowMs: number): Promise<RateLimitResult> {
  const resetAt = new Date(Date.now() + windowMs);
  try {
    const rows = await db.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "rate_limits" ("key", "count", "resetAt")
      VALUES (${key}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "rate_limits"."resetAt" <= now() THEN 1 ELSE "rate_limits"."count" + 1 END,
        "resetAt" = CASE WHEN "rate_limits"."resetAt" <= now() THEN ${resetAt} ELSE "rate_limits"."resetAt" END
      RETURNING "count"
    `;
    const count = Number(rows[0]?.count ?? 1);
    return { allowed: count <= limit, remaining: Math.max(0, limit - count) };
  } catch (error) {
    // The database is required for the whole game; failing closed avoids
    // turning an outage into an open door.
    console.error("Rate limit unavailable", error);
    return { allowed: false, remaining: 0, unavailable: true };
  }
}

export async function peekRateLimit(key: string, limit: number): Promise<RateLimitResult> {
  try {
    const entry = await db.rateLimit.findUnique({ where: { key }, select: { count: true, resetAt: true } });
    if (!entry || entry.resetAt <= new Date()) return { allowed: true, remaining: limit };
    return { allowed: entry.count < limit, remaining: Math.max(0, limit - entry.count) };
  } catch (error) {
    console.error("Rate limit unavailable", error);
    return { allowed: false, remaining: 0, unavailable: true };
  }
}

export async function resetRateLimit(key: string) {
  try {
    await db.rateLimit.delete({ where: { key } });
  } catch {
    // Deleting an absent or expired counter is not an error.
  }
}

export function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "local";
}

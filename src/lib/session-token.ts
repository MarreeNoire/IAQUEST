import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "pq_session";

function signature(profileId: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET doit contenir au moins 32 caractères.");
  return createHmac("sha256", secret).update(profileId).digest("base64url");
}

/** Signs a profile id for the session cookie. */
export function signSession(profileId: string) {
  return `${profileId}.${signature(profileId)}`;
}

/** Verifies the cookie value without touching the database. */
export function profileIdFromToken(token?: string) {
  if (!token) return null;
  const [profileId, received] = token.split(".");
  if (!profileId || !received || !/^[a-zA-Z0-9_-]{8,80}$/.test(profileId)) return null;
  const expected = Buffer.from(signature(profileId));
  const actual = Buffer.from(received);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? profileId : null;
}

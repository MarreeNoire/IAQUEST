import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";

export const SESSION_COOKIE = "pq_guest";
const SESSION_AGE = 60 * 60 * 24 * 365;

function signature(profileId: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET doit contenir au moins 32 caractères.");
  return createHmac("sha256", secret).update(profileId).digest("base64url");
}

function verifyToken(token?: string) {
  if (!token) return null;
  const [profileId, received] = token.split(".");
  if (!profileId || !received || !/^[a-zA-Z0-9_-]{8,80}$/.test(profileId)) return null;
  const expected = Buffer.from(signature(profileId));
  const actual = Buffer.from(received);
  return expected.length === actual.length && timingSafeEqual(expected, actual) ? profileId : null;
}

export async function getOrCreateGuest() {
  const cookieStore = await cookies();
  const existingId = verifyToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (existingId) {
    const existing = await db.profile.findUnique({ where: { id: existingId }, select: { id: true, handle: true, xp: true, streak: true } });
    if (existing) return existing;
  }

  const suffix = randomBytes(3).toString("hex").toUpperCase();
  const profile = await db.profile.create({ data: { handle: `Joueur-${suffix}` }, select: { id: true, handle: true, xp: true, streak: true } });
  cookieStore.set(SESSION_COOKIE, `${profile.id}.${signature(profile.id)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_AGE,
  });
  return profile;
}

export function profileIdFromToken(token?: string) {
  return verifyToken(token);
}

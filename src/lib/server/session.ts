import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { DomainError } from "./errors";
import { clientKey, consumeRateLimit } from "./rate-limit";

export const SESSION_COOKIE = "pq_guest";
const SESSION_AGE = 60 * 60 * 24 * 365;
const GUEST_CREATIONS_PER_HOUR = 20;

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

export function profileIdFromToken(token?: string) {
  return verifyToken(token);
}

export async function setSession(profileId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, `${profileId}.${signature(profileId)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_AGE,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

async function createGuestProfile() {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const suffix = randomBytes(3).toString("hex").toUpperCase();
    try {
      return await db.profile.create({
        data: { handle: `Joueur-${suffix}` },
        select: { id: true, handle: true, xp: true, streak: true },
      });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") continue;
      throw error;
    }
  }
  throw new DomainError("Impossible de créer un profil pour le moment. Réessaie dans un instant.", 503);
}

export async function getOrCreateGuest(request: Request) {
  const cookieStore = await cookies();
  const existingId = verifyToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (existingId) {
    const existing = await db.profile.findUnique({
      where: { id: existingId },
      select: { id: true, handle: true, xp: true, streak: true },
    });
    if (existing) return { profile: existing, created: false };
  }

  const limit = await consumeRateLimit(`guest:${clientKey(request)}`, GUEST_CREATIONS_PER_HOUR, 60 * 60 * 1000);
  if (!limit.allowed) {
    throw new DomainError("Trop de profils créés depuis cette adresse. Réessaie dans une heure.", 429);
  }

  const profile = await createGuestProfile();
  await setSession(profile.id);
  return { profile, created: true };
}

export async function profileIdFromCookie() {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(SESSION_COOKIE)?.value);
}

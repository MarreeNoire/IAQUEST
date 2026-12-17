import { cookies } from "next/headers";
import { db } from "./db";
import { DomainError } from "./errors";
import { SESSION_COOKIE, profileIdFromToken, signSession } from "@/lib/session-token";

export { SESSION_COOKIE } from "@/lib/session-token";

const SESSION_AGE = 60 * 60 * 24 * 365;

export type Account = { id: string };

/**
 * Resolves a signed cookie to an account. Profiles without an email and a
 * password are not accounts: they can never own a session.
 */
export async function getAccount(token?: string): Promise<Account | null> {
  const profileId = profileIdFromToken(token);
  if (!profileId) return null;
  const profile = await db.profile.findFirst({
    where: { id: profileId, email: { not: null }, passwordHash: { not: null } },
    select: { id: true },
  });
  return profile;
}

/** Reads the session cookie and returns the logged-in account, or throws 401. */
export async function requireAccount(): Promise<Account> {
  const cookieStore = await cookies();
  const account = await getAccount(cookieStore.get(SESSION_COOKIE)?.value);
  if (!account) throw new DomainError("Connecte-toi pour continuer.", 401);
  return account;
}

export async function setSession(profileId: string) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, signSession(profileId), {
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

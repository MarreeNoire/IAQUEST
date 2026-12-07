import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/server/db";
import { SESSION_COOKIE, profileIdFromToken } from "@/lib/server/session";
import { credentialsInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { hashPassword } from "@/lib/server/password";
import { clientKey, consumeRateLimit, resetRateLimit } from "@/lib/server/rate-limit";
import { playerSnapshot } from "@/lib/server/progression";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";

/** Claims the current guest profile with an email and a password. */
export async function POST(request: Request) {
  const ip = clientKey(request);
  const limitKey = `account:claim:${ip}`;
  try {
    const profileId = profileIdFromToken((await cookies()).get(SESSION_COOKIE)?.value);
    if (!profileId) return NextResponse.json({ error: "Recharge la page pour sécuriser ton profil." }, { status: 401 });

    const limit = await consumeRateLimit(limitKey, 5, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Trop de tentatives depuis cette adresse. Réessaie dans une heure." }, { status: 429 });
    }

    const parsed = credentialsInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });

    const profile = await db.profile.findUnique({ where: { id: profileId }, select: { email: true } });
    if (!profile) return NextResponse.json({ error: "Ta session a expiré. Recharge la page." }, { status: 401 });
    if (profile.email) return NextResponse.json({ error: "Ce profil est déjà sécurisé." }, { status: 409 });

    const passwordHash = await hashPassword(parsed.data.password);
    try {
      await db.profile.update({
        where: { id: profileId },
        data: { email: parsed.data.email, passwordHash, claimedAt: new Date() },
      });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") {
        return NextResponse.json({ error: "Cette adresse est déjà utilisée par un autre profil." }, { status: 409 });
      }
      throw error;
    }

    await resetRateLimit(limitKey);
    return NextResponse.json({ player: await playerSnapshot(profileId) });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Account claim failed", error);
    return NextResponse.json({ error: "Impossible de sécuriser ce profil pour le moment." }, { status: 503 });
  }
}

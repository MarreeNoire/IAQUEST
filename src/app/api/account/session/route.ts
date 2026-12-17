import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { credentialsInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { verifyPassword } from "@/lib/server/password";
import { clientKey, consumeRateLimit, peekRateLimit, resetRateLimit } from "@/lib/server/rate-limit";
import { setSession } from "@/lib/server/session";
import { playerSnapshot } from "@/lib/server/progression";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";
const LOGIN_FAILURES = 8;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

/** Signs back into a secured profile, possibly from another browser. */
export async function POST(request: Request) {
  const ip = clientKey(request);
  const limitKey = `account:login:${ip}`;
  try {
    const limit = await peekRateLimit(limitKey, LOGIN_FAILURES);
    if (limit.unavailable) {
      return NextResponse.json({ error: "Le service de compte est momentanément indisponible. Réessaie dans un instant." }, { status: 503 });
    }
    if (!limit.allowed) {
      return NextResponse.json({ error: "Trop de tentatives de connexion. Réessaie dans quinze minutes." }, { status: 429 });
    }

    const parsed = credentialsInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });

    const profile = await db.profile.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, passwordHash: true },
    });
    const valid = profile ? await verifyPassword(parsed.data.password, profile.passwordHash) : false;
    if (!profile || !valid) {
      await consumeRateLimit(limitKey, LOGIN_FAILURES, LOGIN_WINDOW_MS);
      return NextResponse.json({ error: "Adresse e-mail ou mot de passe incorrect." }, { status: 401 });
    }

    await resetRateLimit(limitKey);
    await setSession(profile.id);
    return NextResponse.json({ player: await playerSnapshot(profile.id) });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Account login failed", error);
    return NextResponse.json({ error: "Impossible de te connecter pour le moment." }, { status: 503 });
  }
}

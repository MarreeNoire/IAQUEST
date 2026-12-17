import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { credentialsInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { hashPassword } from "@/lib/server/password";
import { clientKey, consumeRateLimit } from "@/lib/server/rate-limit";
import { setSession } from "@/lib/server/session";
import { playerSnapshot } from "@/lib/server/progression";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";
const REGISTRATIONS_PER_HOUR = 5;

function generateHandle() {
  return `Joueur-${randomBytes(4).toString("hex").toUpperCase()}`;
}

function isEmailConflict(error: unknown) {
  if ((error as { code?: string }).code !== "P2002") return false;
  const target = (error as { meta?: { target?: unknown } }).meta?.target;
  return String(Array.isArray(target) ? target.join(",") : target ?? "").includes("email");
}

/** Creates an account. A profile cannot exist or play without one. */
export async function POST(request: Request) {
  const ip = clientKey(request);
  const limitKey = `account:register:${ip}`;
  try {
    const limit = await consumeRateLimit(limitKey, REGISTRATIONS_PER_HOUR, 60 * 60 * 1000);
    if (limit.unavailable) {
      return NextResponse.json({ error: "Le service de compte est momentanément indisponible. Réessaie dans un instant." }, { status: 503 });
    }
    if (!limit.allowed) {
      return NextResponse.json({ error: "Trop de comptes créés depuis cette adresse. Réessaie dans une heure." }, { status: 429 });
    }

    const parsed = credentialsInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });

    const existing = await db.profile.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
    if (existing) return NextResponse.json({ error: "Cette adresse est déjà utilisée. Connecte-toi ou choisis-en une autre." }, { status: 409 });

    const passwordHash = await hashPassword(parsed.data.password);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const profile = await db.profile.create({
          data: {
            handle: generateHandle(),
            email: parsed.data.email,
            passwordHash,
            claimedAt: new Date(),
          },
          select: { id: true },
        });
        await setSession(profile.id);
        return NextResponse.json({ player: await playerSnapshot(profile.id) }, { status: 201 });
      } catch (error) {
        if (isEmailConflict(error)) {
          return NextResponse.json({ error: "Cette adresse est déjà utilisée. Connecte-toi ou choisis-en une autre." }, { status: 409 });
        }
        if ((error as { code?: string }).code === "P2002") continue;
        throw error;
      }
    }
    throw new DomainError("Impossible de créer ton compte pour le moment. Réessaie dans un instant.", 503);
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Account registration failed", error);
    return NextResponse.json({ error: "Impossible de créer ton compte pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

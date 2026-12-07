import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createDuelInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { createDuel } from "@/lib/server/duels";
import { DomainError } from "@/lib/server/errors";
import { profileIdFromToken, SESSION_COOKIE } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const profileId = profileIdFromToken((await cookies()).get(SESSION_COOKIE)?.value);
    if (!profileId) return NextResponse.json({ error: "Recharge la page pour reprendre ta session." }, { status: 401 });
    const parsed = createDuelInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    return NextResponse.json(await createDuel(profileId, parsed.data.objective, parsed.data.prompt), { status: 201 });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Duel creation failed", error);
    return NextResponse.json({ error: "Impossible de créer le duel." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { joinDuelInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { getDuel, joinDuel } from "@/lib/server/duels";
import { DomainError } from "@/lib/server/attempts";
import { profileIdFromToken, SESSION_COOKIE } from "@/lib/server/session";

export const runtime = "nodejs";
type Context = { params: Promise<{ code: string }> };

export async function GET(_request: Request, { params }: Context) {
  try { return NextResponse.json(await getDuel((await params).code.toUpperCase())); }
  catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    return NextResponse.json({ error: "Le duel est indisponible." }, { status: 503 });
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const profileId = profileIdFromToken((await cookies()).get(SESSION_COOKIE)?.value);
    if (!profileId) return NextResponse.json({ error: "Recharge la page pour reprendre ta session." }, { status: 401 });
    const parsed = joinDuelInput.safeParse({ ...(await readJson(request) as object), code: (await params).code });
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    return NextResponse.json(await joinDuel(profileId, parsed.data.code, parsed.data.prompt));
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Duel join failed", error);
    return NextResponse.json({ error: "Impossible de rejoindre le duel." }, { status: 503 });
  }
}

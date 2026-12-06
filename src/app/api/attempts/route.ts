import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { attemptInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { DomainError, submitAttempt } from "@/lib/server/attempts";
import { profileIdFromToken, SESSION_COOKIE } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const profileId = profileIdFromToken((await cookies()).get(SESSION_COOKIE)?.value);
    if (!profileId) return NextResponse.json({ error: "Ta session a expiré. Recharge la page pour en créer une nouvelle." }, { status: 401 });
    const parsed = attemptInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    return NextResponse.json(await submitAttempt(profileId, parsed.data.levelId, parsed.data.prompt));
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Attempt submission failed", error);
    return NextResponse.json({ error: "Ta réponse n’a pas pu être enregistrée. Réessaie dans un instant." }, { status: 503 });
  }
}

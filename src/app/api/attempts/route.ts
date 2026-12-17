import { NextResponse } from "next/server";
import { attemptInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { DomainError, submitAttempt } from "@/lib/server/attempts";
import { requireAccount } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { id: profileId } = await requireAccount();
    const parsed = attemptInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    return NextResponse.json(await submitAttempt(profileId, parsed.data.levelId, parsed.data.prompt));
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Attempt failed", error);
    return NextResponse.json({ error: "Ta réponse n’a pas pu être enregistrée pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

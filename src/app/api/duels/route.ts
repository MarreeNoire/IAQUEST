import { NextResponse } from "next/server";
import { createDuelInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { createDuel } from "@/lib/server/duels";
import { DomainError } from "@/lib/server/errors";
import { requireAccount } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { id: profileId } = await requireAccount();
    const parsed = createDuelInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });
    return NextResponse.json(await createDuel(profileId, parsed.data.objective, parsed.data.prompt), { status: 201 });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Duel creation failed", error);
    return NextResponse.json({ error: "La salle n’a pas pu être créée pour le moment." }, { status: 503 });
  }
}

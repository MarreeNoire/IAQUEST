import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handleInput, readJson, RequestBodyError, validationMessage } from "@/lib/server/validation";
import { requireAccount } from "@/lib/server/session";
import { playerSnapshot } from "@/lib/server/progression";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";

/** Changes the public handle of the signed-in account. */
export async function PATCH(request: Request) {
  try {
    const account = await requireAccount();
    const parsed = handleInput.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: validationMessage(parsed.error) }, { status: 400 });

    try {
      await db.profile.update({
        where: { id: account.id },
        data: { handle: parsed.data.handle },
        select: { id: true },
      });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") {
        return NextResponse.json({ error: "Ce pseudo est déjà pris. Choisis-en un autre." }, { status: 409 });
      }
      throw error;
    }

    return NextResponse.json({ player: await playerSnapshot(account.id) });
  } catch (error) {
    if (error instanceof RequestBodyError) return NextResponse.json({ error: error.message }, { status: error.status });
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Profile update failed", error);
    return NextResponse.json({ error: "Impossible de modifier ton profil pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

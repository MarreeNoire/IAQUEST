import { NextResponse } from "next/server";
import { getOrCreateGuest } from "@/lib/server/session";
import { playerSnapshot } from "@/lib/server/progression";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    const { profile } = await getOrCreateGuest(request);
    return NextResponse.json({ player: await playerSnapshot(profile.id) });
  } catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Guest session unavailable", error);
    return NextResponse.json({ error: "Impossible de charger ta progression pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

import { NextResponse } from "next/server";
import { getOrCreateGuest } from "@/lib/server/session";
import { playerSnapshot } from "@/lib/server/progression";

export const runtime = "nodejs";

export async function GET() {
  try {
    const profile = await getOrCreateGuest();
    return NextResponse.json({ player: await playerSnapshot(profile.id) });
  } catch (error) {
    console.error("Guest session unavailable", error);
    return NextResponse.json({ error: "Impossible de charger ta progression pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

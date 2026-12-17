import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, getAccount } from "@/lib/server/session";
import { playerSnapshot } from "@/lib/server/progression";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";

/** Returns the current account, or null. It never creates a profile. */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  try {
    const account = await getAccount(token);
    if (!account) {
      if (token) cookieStore.delete(SESSION_COOKIE);
      return NextResponse.json({ player: null }, { headers: { "Cache-Control": "no-store" } });
    }
    return NextResponse.json({ player: await playerSnapshot(account.id) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Session unavailable", error);
    return NextResponse.json({ error: "Impossible de charger ta progression pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

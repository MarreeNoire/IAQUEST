import { NextResponse } from "next/server";
import { clearSession } from "@/lib/server/session";

export const runtime = "nodejs";

/** Ends the current account session. No replacement profile is created. */
export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true });
}

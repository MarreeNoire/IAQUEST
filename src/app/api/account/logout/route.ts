import { NextResponse } from "next/server";
import { clearSession } from "@/lib/server/session";

export const runtime = "nodejs";

/**
 * Leaves the current profile. The next /api/session call creates a fresh guest
 * profile, so signing out never destroys or resets the account.
 */
export async function POST() {
  await clearSession();
  return NextResponse.json({ ok: true });
}

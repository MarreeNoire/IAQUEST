import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";

export const runtime = "nodejs";

export async function GET() {
  try {
    // Only real accounts appear in the ranking. Email addresses stay private.
    const players = await db.profile.findMany({
      where: { email: { not: null }, passwordHash: { not: null } },
      orderBy: [{ xp: "desc" }, { createdAt: "asc" }],
      take: 20,
      select: { handle: true, xp: true, streak: true },
    });
    return NextResponse.json({ players });
  } catch (error) {
    console.error("Leaderboard unavailable", error);
    return NextResponse.json({ error: "Le classement ne peut pas être chargé pour le moment." }, { status: 503 });
  }
}

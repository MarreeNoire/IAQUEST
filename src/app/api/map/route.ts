import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAccount } from "@/lib/server/session";
import { DomainError } from "@/lib/server/errors";

export const runtime = "nodejs";

export async function GET() {
  try {
    const { id: profileId } = await requireAccount();

    // PostgreSQL is the runtime mirror of the Supabase curriculum. Unpublished
    // content is archived, never deleted, so history stays intact while the map
    // only exposes active territories and lessons.
    const territories = await db.territory.findMany({
      where: { archivedAt: null },
      orderBy: { order: "asc" },
      include: {
        levels: {
          where: { archivedAt: null },
          orderBy: { order: "asc" },
          include: { progress: { where: { profileId }, select: { bestScore: true, completedAt: true } } },
        },
      },
    });

    const map = territories.map((territory) => {
      let previousCompleted = true;
      return {
        id: territory.id,
        slug: territory.slug,
        title: territory.title,
        description: territory.description,
        outcome: territory.outcome,
        lessonCount: territory.levels.length,
        duration: territory.duration,
        levels: territory.levels.map((level) => {
          const progress = level.progress[0];
          const unlocked = previousCompleted;
          previousCompleted = Boolean(progress?.completedAt);
          return {
            id: level.id,
            title: level.title,
            courseTitle: territory.title,
            courseLessonCount: territory.levels.length,
            order: level.order,
            unlocked,
            completed: Boolean(progress?.completedAt),
          };
        }),
      };
    });

    return NextResponse.json({ territories: map });
  } catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Map unavailable", error);
    return NextResponse.json({ error: "La carte n’a pas pu être chargée. Réessaie dans un instant." }, { status: 503 });
  }
}

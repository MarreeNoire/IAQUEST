import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { requireAccount } from "@/lib/server/session";
import { DomainError } from "@/lib/server/errors";
import { parseQuiz, publicQuiz } from "@/lib/quiz";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id: profileId } = await requireAccount();

    const { id } = await params;
    const level = await db.level.findUnique({
      where: { id },
      include: {
        territory: { select: { slug: true, title: true, description: true, duration: true, archivedAt: true } },
        progress: { where: { profileId }, select: { bestScore: true, completedAt: true } },
      },
    });
    if (!level || level.archivedAt || level.territory.archivedAt) {
      return NextResponse.json({ error: "Cette leçon n’existe pas." }, { status: 404 });
    }

    if (level.order > 1) {
      const previous = await db.level.findFirst({
        where: { territoryId: level.territoryId, archivedAt: null, order: { lt: level.order } },
        orderBy: { order: "desc" },
        select: { id: true },
      });
      const previousProgress = previous
        ? await db.levelProgress.findUnique({
            where: { profileId_levelId: { profileId, levelId: previous.id } },
            select: { completedAt: true },
          })
        : null;
      if (!previousProgress?.completedAt) {
        return NextResponse.json({ error: "Termine la leçon précédente pour accéder à celle-ci." }, { status: 403 });
      }
    }

    const courseLessonCount = await db.level.count({ where: { territoryId: level.territoryId, archivedAt: null } });

    return NextResponse.json({
      id: level.id,
      title: level.title,
      courseSlug: level.territory.slug,
      courseTitle: level.territory.title,
      courseDescription: level.territory.description,
      duration: level.territory.duration ?? "",
      order: level.order,
      courseLessonCount,
      objective: level.objective,
      lesson: level.lesson,
      example: level.example,
      quiz: publicQuiz(parseQuiz(level.quiz)),
      completed: Boolean(level.progress[0]?.completedAt),
      bestScore: level.progress[0]?.bestScore ?? 0,
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof DomainError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Lesson unavailable", error);
    return NextResponse.json({ error: "Cette leçon ne peut pas être chargée pour le moment. Réessaie dans un instant." }, { status: 503 });
  }
}

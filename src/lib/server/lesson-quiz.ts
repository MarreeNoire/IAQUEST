import { db } from "./db";
import { gradeQuiz, parseQuiz, type QuizAnswer } from "@/lib/quiz";
import { DomainError } from "./errors";
import { utcDay } from "./attempts";

/**
 * Valide une leçon par son questionnaire.
 *
 * Le questionnaire est noté côté serveur : les bonnes réponses ne quittent
 * jamais l'API. Les trois réponses doivent être justes pour valider l'étape,
 * et les essais sont illimités.
 */
export async function submitLessonQuiz(profileId: string, levelId: string, answers: QuizAnswer[]) {
  const today = utcDay();
  return db.$transaction(async (tx) => {
    // Sérialise les envois d'un même joueur : pas de double XP.
    const locked = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "profiles" WHERE "id" = ${profileId} FOR UPDATE`;
    if (!locked.length) throw new DomainError("Ta session a expiré. Recharge la page pour reprendre.", 401);

    const level = await tx.level.findUnique({ where: { id: levelId }, include: { territory: true } });
    if (!level || level.archivedAt || level.territory.archivedAt) throw new DomainError("Cette leçon n’existe pas.", 404);

    const levels = await tx.level.findMany({
      where: { territoryId: level.territoryId, archivedAt: null },
      orderBy: { order: "asc" },
      select: { id: true },
    });
    const levelIndex = levels.findIndex((item) => item.id === levelId);
    if (levelIndex < 0) throw new DomainError("Cette leçon n’est pas disponible.", 404);
    if (levelIndex > 0) {
      const previous = await tx.levelProgress.findUnique({
        where: { profileId_levelId: { profileId, levelId: levels[levelIndex - 1].id } },
        select: { completedAt: true },
      });
      if (!previous?.completedAt) throw new DomainError("Termine la leçon précédente pour continuer.", 403);
    }

    const questions = parseQuiz(level.quiz);
    if (!questions.length) throw new DomainError("Cette leçon n’a pas encore de questionnaire. Réessaie plus tard.", 409);

    const graded = gradeQuiz(questions, answers);
    const score = Math.round((graded.correct / graded.total) * 100);
    const passed = graded.correct === graded.total;

    const [profile, prior] = await Promise.all([
      tx.profile.findUniqueOrThrow({ where: { id: profileId } }),
      tx.levelProgress.findUnique({ where: { profileId_levelId: { profileId, levelId } }, select: { bestScore: true, completedAt: true } }),
    ]);

    const xpAwarded = Math.max(0, score - (prior?.bestScore ?? 0));
    const yesterday = new Date(today.getTime() - 86_400_000);
    const lastActive = profile.lastActive ? utcDay(profile.lastActive) : null;
    const streak = !passed ? profile.streak
      : lastActive?.getTime() === today.getTime() ? profile.streak
      : lastActive?.getTime() === yesterday.getTime() ? profile.streak + 1 : 1;
    const completedAt = passed ? (prior?.completedAt ?? new Date()) : prior?.completedAt ?? null;
    const bestScore = Math.max(prior?.bestScore ?? 0, score);

    await tx.levelProgress.upsert({
      where: { profileId_levelId: { profileId, levelId } },
      update: { bestScore, completedAt },
      create: { profileId, levelId, bestScore, completedAt },
    });
    await tx.profile.update({
      where: { id: profileId },
      data: passed ? { xp: { increment: xpAwarded }, streak, lastActive: today } : { xp: { increment: xpAwarded } },
    });

    const earned: string[] = [];
    const completedCount = await tx.levelProgress.count({
      where: { profileId, completedAt: { not: null }, level: { archivedAt: null, territory: { archivedAt: null } } },
    });
    if (completedCount >= 1) earned.push("first-mission");
    if (score >= 80) earned.push("clear-brief");
    if (completedCount >= 5) earned.push("five-missions");
    if (streak >= 3) earned.push("three-days");
    if (earned.length) {
      const matching = await tx.badge.findMany({ where: { slug: { in: earned } }, select: { id: true } });
      await tx.userBadge.createMany({ data: matching.map(({ id }) => ({ profileId, badgeId: id })), skipDuplicates: true });
    }

    return {
      total: graded.total,
      correct: graded.correct,
      score,
      passed,
      bestScore,
      xpAwarded,
      completed: Boolean(completedAt),
      items: graded.items,
    };
  });
}

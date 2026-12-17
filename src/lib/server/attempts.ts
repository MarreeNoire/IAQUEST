import { db } from "./db";
import { evaluatePrompt } from "@/lib/scoring";
import { DomainError } from "./errors";

export { DomainError } from "./errors";

export const DAILY_ATTEMPTS = 5;
const COMPLETION_SCORE = 65;
export const utcDay = (date = new Date()) => new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

/**
 * Essais réellement consommés aujourd'hui sur une leçon : une réponse vide,
 * hors sujet ou illisible n'est pas évaluée, donc elle ne compte pas.
 */
export async function attemptsUsedToday(profileId: string, levelId: string) {
  return db.attempt.count({
    where: { profileId, levelId, createdAt: { gte: utcDay() }, score: { gt: 0 } },
  });
}

export async function submitAttempt(profileId: string, levelId: string, prompt: string) {
  const today = utcDay();
  return db.$transaction(async (tx) => {
    // Serialize a player's attempts so concurrent requests cannot exceed the daily cap or double-award XP.
    const lockedProfiles = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "profiles" WHERE "id" = ${profileId} FOR UPDATE`;
    if (!lockedProfiles.length) throw new DomainError("Ta session a expiré. Recharge la page pour reprendre.", 401);
    const [profile, level, attemptsToday] = await Promise.all([
      tx.profile.findUniqueOrThrow({ where: { id: profileId } }),
      tx.level.findUnique({ where: { id: levelId }, include: { territory: true } }),
      tx.attempt.count({ where: { profileId, levelId, createdAt: { gte: today }, score: { gt: 0 } } }),
    ]);
    if (!level || level.archivedAt || level.territory.archivedAt) throw new DomainError("Cette leçon n’existe pas.", 404);
    const levels = await tx.level.findMany({
      where: { territoryId: level.territoryId, archivedAt: null },
      orderBy: { order: "asc" },
      select: { id: true },
    });
    const levelIndex = levels.findIndex((item) => item.id === levelId);
    if (levelIndex < 0) throw new DomainError("Cette leçon n’est pas disponible.", 404);
    if (levelIndex > 0) {
      const previous = await tx.levelProgress.findUnique({ where: { profileId_levelId: { profileId, levelId: levels[levelIndex - 1].id } } });
      if (!previous?.completedAt) throw new DomainError("Termine la leçon précédente pour continuer.", 403);
    }

    const priorProgress = await tx.levelProgress.findUnique({ where: { profileId_levelId: { profileId, levelId } } });
    const result = evaluatePrompt(prompt, level.objective, level.exercise, level.correction);
    const evaluated = result.status === "evaluated";

    if (evaluated && attemptsToday >= DAILY_ATTEMPTS) {
      throw new DomainError("Tu as utilisé tes cinq essais du jour sur cette leçon. Reviens demain ou continue une autre leçon.", 429);
    }

    // Une réponse non évaluée reste enregistrée pour l'historique, mais elle ne
    // consomme ni essai, ni XP, ni progression.
    if (!evaluated) {
      const attempt = await tx.attempt.create({ data: {
        profileId, levelId, prompt, score: 0, criteria: result.criteria, feedback: result.feedback, xpAwarded: 0,
      } });
      return {
        attempt, score: 0, feedback: result.feedback, criteria: result.criteria, rubric: result.rubric, status: result.status,
        xpAwarded: 0, evaluated: false, completed: Boolean(priorProgress?.completedAt),
        attemptsRemaining: Math.max(0, DAILY_ATTEMPTS - attemptsToday), attemptsPerDay: DAILY_ATTEMPTS,
      };
    }

    const xpAwarded = Math.max(0, result.score - (priorProgress?.bestScore ?? 0));
    const yesterday = new Date(today.getTime() - 86_400_000);
    const lastActive = profile.lastActive ? utcDay(profile.lastActive) : null;
    const validated = result.score >= COMPLETION_SCORE;
    // La série ne compte que les étapes validées, pas le simple fait d'essayer.
    const streak = !validated ? profile.streak
      : lastActive?.getTime() === today.getTime() ? profile.streak
      : lastActive?.getTime() === yesterday.getTime() ? profile.streak + 1 : 1;
    const completedAt = validated ? (priorProgress?.completedAt ?? new Date()) : priorProgress?.completedAt ?? null;

    const attempt = await tx.attempt.create({ data: {
      profileId, levelId, prompt, score: result.score, criteria: result.criteria, feedback: result.feedback, xpAwarded,
    } });
    await tx.levelProgress.upsert({
      where: { profileId_levelId: { profileId, levelId } },
      update: { bestScore: Math.max(priorProgress?.bestScore ?? 0, result.score), completedAt },
      create: { profileId, levelId, bestScore: result.score, completedAt },
    });
    await tx.profile.update({
      where: { id: profileId },
      data: validated ? { xp: { increment: xpAwarded }, streak, lastActive: today } : { xp: { increment: xpAwarded } },
    });

    const earned = [];
    const completedCount = await tx.levelProgress.count({
      where: { profileId, completedAt: { not: null }, level: { archivedAt: null, territory: { archivedAt: null } } },
    });
    if (completedCount >= 1) earned.push("first-mission");
    if (result.score >= 80) earned.push("clear-brief");
    if (completedCount >= 5) earned.push("five-missions");
    if (streak >= 3) earned.push("three-days");
    if (earned.length) {
      const matching = await tx.badge.findMany({ where: { slug: { in: earned } }, select: { id: true } });
      await tx.userBadge.createMany({ data: matching.map(({ id }) => ({ profileId, badgeId: id })), skipDuplicates: true });
    }
    return {
      attempt, score: result.score, feedback: result.feedback, criteria: result.criteria, rubric: result.rubric, status: result.status,
      xpAwarded, evaluated: true, completed: Boolean(completedAt),
      attemptsRemaining: Math.max(0, DAILY_ATTEMPTS - attemptsToday - 1), attemptsPerDay: DAILY_ATTEMPTS,
    };
  });
}

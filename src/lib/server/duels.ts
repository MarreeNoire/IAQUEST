import { randomBytes } from "node:crypto";
import { db } from "./db";
import { evaluatePrompt } from "@/lib/scoring";
import { DomainError } from "./attempts";

const publicDuel = {
  id: true,
  code: true,
  objective: true,
  status: true,
  expiresAt: true,
  entries: { select: { score: true, createdAt: true, profile: { select: { handle: true } } }, orderBy: { createdAt: "asc" as const } },
};

export async function createDuel(profileId: string, objective: string, prompt: string) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from(randomBytes(5), (byte) => alphabet[byte & 31]).join("");
  const evaluation = evaluatePrompt(prompt, objective);
  return db.duel.create({
    data: {
      code,
      objective,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      entries: { create: { profileId, prompt, score: evaluation.score } },
    },
    select: publicDuel,
  });
}

export async function joinDuel(profileId: string, code: string, prompt: string) {
  return db.$transaction(async (tx) => {
    const duel = await tx.duel.findUnique({ where: { code }, include: { entries: true } });
    if (!duel) throw new DomainError("Ce code ne correspond à aucune salle.", 404);
    if (duel.entries.some((entry) => entry.profileId === profileId)) throw new DomainError("Tu as déjà joué dans cette salle.", 409);
    if (duel.expiresAt <= new Date() || duel.status !== "WAITING") throw new DomainError("Cette salle a expiré ou le duel a déjà commencé.", 404);
    const claimed = await tx.duel.updateMany({ where: { id: duel.id, status: "WAITING", expiresAt: { gt: new Date() } }, data: { status: "COMPLETE" } });
    if (claimed.count !== 1) throw new DomainError("Un autre joueur vient de terminer ce duel avant toi.", 409);
    const score = evaluatePrompt(prompt, duel.objective).score;
    await tx.duelEntry.create({ data: { duelId: duel.id, profileId, prompt, score } });
    const hostEntry = duel.entries[0];
    const winnerId = hostEntry && hostEntry.score !== score ? (hostEntry.score > score ? hostEntry.profileId : profileId) : null;
    if (winnerId) {
      const badge = await tx.badge.findUnique({ where: { slug: "duel-winner" }, select: { id: true } });
      if (badge) await tx.userBadge.createMany({ data: [{ profileId: winnerId, badgeId: badge.id }], skipDuplicates: true });
    }
    return tx.duel.findUniqueOrThrow({ where: { id: duel.id }, select: publicDuel });
  });
}

export async function getDuel(code: string) {
  const duel = await db.duel.findUnique({ where: { code }, select: publicDuel });
  if (!duel || duel.expiresAt <= new Date()) throw new DomainError("Le code de cette salle a expiré.", 404);
  return duel;
}

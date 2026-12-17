import { randomBytes } from "node:crypto";
import { db } from "./db";
import { evaluatePrompt } from "@/lib/scoring";
import { DomainError } from "./errors";
import { duelOutcome, duelXp } from "@/lib/duel-rules";

const DUEL_LIFETIME_MS = 60 * 60 * 1000;
const DUEL_CREATIONS_PER_HOUR = 5;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

type DuelStatusValue = "WAITING" | "COMPLETE" | "EXPIRED";

type DuelRecord = {
  id: string;
  code: string;
  objective: string;
  status: DuelStatusValue;
  expiresAt: Date;
  entries: Array<{
    profileId: string;
    score: number;
    xpAwarded: number;
    createdAt: Date;
    profile: { handle: string };
  }>;
};

export type DuelView = {
  id: string;
  code: string;
  objective: string;
  status: DuelStatusValue;
  expiresAt: Date;
  participantCount: number;
  entries: Array<{ score: number; xpAwarded: number; createdAt: Date; handle: string }>;
  viewer: {
    isParticipant: boolean;
    outcome: "win" | "loss" | "tie" | null;
    xpAwarded: number;
  };
};

const duelSelect = {
  id: true,
  code: true,
  objective: true,
  status: true,
  expiresAt: true,
  entries: {
    select: {
      profileId: true,
      score: true,
      xpAwarded: true,
      createdAt: true,
      profile: { select: { handle: true } },
    },
    orderBy: { createdAt: "asc" as const },
  },
};

function generateCode() {
  return Array.from(randomBytes(5), (byte) => CODE_ALPHABET[byte & 31]).join("");
}

/**
 * A duel only reveals scores and handles once it is complete AND the caller
 * took part in it. While waiting, even the host only sees that an opponent is
 * missing, never the opponent's score.
 */
function toView(duel: DuelRecord, profileId: string): DuelView {
  const own = duel.entries.find((entry) => entry.profileId === profileId) ?? null;
  const isParticipant = own !== null;
  const revealed = duel.status === "COMPLETE" && isParticipant;
  const host = duel.entries[0] ?? null;
  const joiner = duel.entries[1] ?? null;

  let outcome: DuelView["viewer"]["outcome"] = null;
  if (revealed && host && joiner) {
    const winner = duelOutcome(host.score, joiner.score);
    outcome = winner === "tie" ? "tie" : winner === "host" ? (profileId === host.profileId ? "win" : "loss") : (profileId === joiner.profileId ? "win" : "loss");
  }

  return {
    id: duel.id,
    code: duel.code,
    objective: duel.objective,
    status: duel.status,
    expiresAt: duel.expiresAt,
    participantCount: duel.entries.length,
    entries: revealed
      ? duel.entries.map((entry) => ({
          score: entry.score,
          xpAwarded: entry.xpAwarded,
          createdAt: entry.createdAt,
          handle: entry.profile.handle,
        }))
      : [],
    viewer: {
      isParticipant,
      outcome,
      xpAwarded: revealed ? own?.xpAwarded ?? 0 : 0,
    },
  };
}

async function requireProfile(profileId: string) {
  const profile = await db.profile.findUnique({ where: { id: profileId }, select: { id: true } });
  if (!profile) throw new DomainError("Ta session a expiré. Recharge la page pour reprendre.", 401);
}

export async function createDuel(profileId: string, objective: string, prompt: string): Promise<DuelView> {
  await requireProfile(profileId);

  const since = new Date(Date.now() - 60 * 60 * 1000);
  const recent = await db.duel.count({
    where: { createdAt: { gte: since }, entries: { some: { profileId } } },
  });
  if (recent >= DUEL_CREATIONS_PER_HOUR) {
    throw new DomainError("Tu as créé cinq salles dans la dernière heure. Réessaie plus tard.", 429);
  }

  const evaluation = evaluatePrompt(prompt, objective, objective);
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      const duel = await db.duel.create({
        data: {
          code: generateCode(),
          objective,
          expiresAt: new Date(Date.now() + DUEL_LIFETIME_MS),
          entries: { create: { profileId, prompt, score: evaluation.score } },
        },
        select: duelSelect,
      });
      return toView(duel, profileId);
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") continue;
      throw error;
    }
  }
  throw new DomainError("Impossible de créer une salle pour le moment. Réessaie dans un instant.", 503);
}

export async function joinDuel(profileId: string, code: string, prompt: string): Promise<DuelView> {
  await requireProfile(profileId);

  return db.$transaction(async (tx) => {
    const duel = await tx.duel.findUnique({ where: { code }, select: duelSelect });
    if (!duel) throw new DomainError("Ce code ne correspond à aucune salle.", 404);
    if (duel.entries.some((entry) => entry.profileId === profileId)) {
      throw new DomainError("Tu as déjà joué dans cette salle.", 409);
    }
    if (duel.expiresAt <= new Date()) {
      await tx.duel.updateMany({ where: { id: duel.id, status: "WAITING" }, data: { status: "EXPIRED" } });
      throw new DomainError("Cette salle a expiré.", 410);
    }
    if (duel.status !== "WAITING") {
      throw new DomainError("Ce duel est déjà terminé.", 409);
    }

    const claimed = await tx.duel.updateMany({
      where: { id: duel.id, status: "WAITING", expiresAt: { gt: new Date() } },
      data: { status: "COMPLETE" },
    });
    if (claimed.count !== 1) {
      throw new DomainError("Un autre joueur vient de terminer ce duel avant toi.", 409);
    }

    const score = evaluatePrompt(prompt, duel.objective, duel.objective).score;
    const host = duel.entries[0] ?? null;
    const outcome = host ? duelOutcome(host.score, score) : "joiner";
    const xp = duelXp(outcome);

    await tx.duelEntry.create({
      data: { duelId: duel.id, profileId, prompt, score, xpAwarded: host ? xp.joiner : 0 },
    });
    if (host) {
      await tx.duelEntry.update({
        where: { duelId_profileId: { duelId: duel.id, profileId: host.profileId } },
        data: { xpAwarded: xp.host },
      });
      await tx.profile.update({ where: { id: host.profileId }, data: { xp: { increment: xp.host } } });
    }
    await tx.profile.update({ where: { id: profileId }, data: { xp: { increment: host ? xp.joiner : 0 } } });

    const winnerId = outcome === "tie" ? null : outcome === "host" ? host?.profileId ?? null : profileId;
    if (winnerId) {
      const badge = await tx.badge.findUnique({ where: { slug: "duel-winner" }, select: { id: true } });
      if (badge) {
        await tx.userBadge.createMany({ data: [{ profileId: winnerId, badgeId: badge.id }], skipDuplicates: true });
      }
    }

    const completed = await tx.duel.findUniqueOrThrow({ where: { id: duel.id }, select: duelSelect });
    return toView(completed, profileId);
  });
}

export async function getDuel(code: string, profileId: string): Promise<DuelView> {
  const duel = await db.duel.findUnique({ where: { code }, select: duelSelect });
  if (!duel) throw new DomainError("Ce code ne correspond à aucune salle.", 404);

  if (duel.status === "WAITING" && duel.expiresAt <= new Date()) {
    await db.duel.updateMany({ where: { id: duel.id, status: "WAITING" }, data: { status: "EXPIRED" } });
    throw new DomainError("Cette salle a expiré.", 410);
  }
  if (duel.status === "EXPIRED") {
    throw new DomainError("Cette salle a expiré.", 410);
  }
  return toView(duel, profileId);
}

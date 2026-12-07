import { db } from "./db";

export async function playerSnapshot(profileId: string) {
  const [profile, completed, badges, nextLevel] = await Promise.all([
    db.profile.findUniqueOrThrow({ where: { id: profileId }, select: { id: true, handle: true, xp: true, streak: true, email: true, claimedAt: true } }),
    db.levelProgress.count({ where: { profileId, completedAt: { not: null }, level: { archivedAt: null, territory: { archivedAt: null } } } }),
    db.userBadge.findMany({ where: { profileId }, include: { badge: { select: { slug: true, name: true, description: true } } }, orderBy: { earnedAt: "desc" } }),
    db.level.findFirst({
      where: {
        archivedAt: null,
        territory: { archivedAt: null },
        progress: { none: { profileId, completedAt: { not: null } } },
      },
      orderBy: [{ territory: { order: "asc" } }, { order: "asc" }],
      select: { id: true, title: true },
    }),
  ]);
  return { ...profile, completedLevels: completed, badges: badges.map(({ badge }) => badge), nextLevel };
}

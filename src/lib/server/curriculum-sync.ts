import { db } from "./db";
import type { SupabaseCourse } from "./supabase-curriculum";

const ARCHIVED_ORDER_FLOOR = 10_000;

type ExistingLevel = { id: string; sourceId: string | null; title: string; archivedAt: Date | null };

export type CurriculumSyncReport = {
  territories: number;
  lessons: number;
  archivedTerritories: number;
  archivedLevels: number;
};

/**
 * Mirrors the published Supabase curriculum into PostgreSQL.
 *
 * - Supabase owns the content; this function never deletes player data.
 * - A territory or lesson that disappears from Supabase is archived, not
 *   deleted, so `LevelProgress` and `Attempt` rows keep their history.
 * - Levels are identified by their Supabase mission id (`sourceId`), not by
 *   their display order, so reordering a path cannot move a player's progress
 *   onto a different lesson.
 */
export async function syncCurriculumMirror(courses: SupabaseCourse[]): Promise<CurriculumSyncReport> {
  const now = new Date();

  return db.$transaction(async (tx) => {
    const report: CurriculumSyncReport = {
      territories: courses.length,
      lessons: 0,
      archivedTerritories: 0,
      archivedLevels: 0,
    };

    const knownTerritories = await tx.territory.findMany({
      select: { id: true, slug: true, order: true, archivedAt: true },
    });
    const publishedSlugs = new Set(courses.map((course) => course.id));
    let archivedOrder = Math.max(ARCHIVED_ORDER_FLOOR, ...knownTerritories.map((territory) => territory.order));

    for (const territory of knownTerritories) {
      if (publishedSlugs.has(territory.slug) || territory.archivedAt) continue;
      archivedOrder += 1;
      await tx.territory.update({
        where: { id: territory.id },
        data: { archivedAt: now, order: archivedOrder },
      });
      report.archivedTerritories += 1;
    }

    for (const [index, course] of courses.entries()) {
      const territory = await tx.territory.upsert({
        where: { slug: course.id },
        update: {
          title: course.title,
          description: course.description,
          outcome: course.description,
          duration: course.duration,
          order: index + 1,
          archivedAt: null,
        },
        create: {
          slug: course.id,
          title: course.title,
          description: course.description,
          outcome: course.description,
          duration: course.duration,
          order: index + 1,
        },
        select: { id: true },
      });

      const existing = await tx.level.findMany({
        where: { territoryId: territory.id },
        select: { id: true, sourceId: true, title: true, archivedAt: true },
      });
      const bySource = new Map<string, ExistingLevel>();
      for (const level of existing) {
        if (level.sourceId) bySource.set(level.sourceId, level);
      }
      const legacy = existing.filter((level) => !level.sourceId);
      const adoptedLegacyIds = new Set<string>();
      const publishedIds = new Set(course.lessons.map((lesson) => lesson.id));

      // A mirror created before `sourceId` existed has lessons identified by
      // title and order only. Adopt them once instead of duplicating them.
      for (const lesson of course.lessons) {
        if (bySource.has(lesson.id)) continue;
        const match = legacy.find((level) => !adoptedLegacyIds.has(level.id) && level.title.trim() === lesson.title.trim());
        if (!match) continue;
        adoptedLegacyIds.add(match.id);
        await tx.level.update({ where: { id: match.id }, data: { sourceId: lesson.id } });
        bySource.set(lesson.id, { ...match, sourceId: lesson.id });
      }

      for (const [order, lesson] of course.lessons.entries()) {
        const content = {
          title: lesson.title,
          objective: lesson.objective,
          lesson: lesson.lesson,
          example: lesson.example,
          exercise: lesson.exercise,
          correction: lesson.correction,
          order: order + 1,
          archivedAt: null,
        };
        const current = bySource.get(lesson.id);
        if (current) {
          await tx.level.update({ where: { id: current.id }, data: content });
        } else {
          await tx.level.create({
            data: { territoryId: territory.id, sourceId: lesson.id, ...content },
          });
        }
        report.lessons += 1;
      }

      for (const level of existing) {
        if (adoptedLegacyIds.has(level.id) || level.archivedAt) continue;
        if (level.sourceId && publishedIds.has(level.sourceId)) continue;
        await tx.level.update({ where: { id: level.id }, data: { archivedAt: now } });
        report.archivedLevels += 1;
      }
    }

    return report;
  }, { maxWait: 10_000, timeout: 120_000 });
}

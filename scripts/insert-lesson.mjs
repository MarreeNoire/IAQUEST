import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { config } from "dotenv";
import pg from "pg";

// Insère (ou met à jour) une leçon depuis un module de scripts/lessons, puis
// régénère src/content/curriculum-index.json pour que la landing suive.
config({ quiet: true });
config({ path: ".env.local", override: true, quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL est requis pour intégrer une leçon.");
  process.exit(1);
}

const target = process.argv[2];
if (!target) {
  console.error("Usage : node scripts/insert-lesson.mjs scripts/lessons/001-claude-projects.mjs");
  process.exit(1);
}

const { default: entry } = await import(pathToFileURL(resolve(target)).href);
if (!entry?.territory?.slug || !entry?.lesson?.sourceId) {
  console.error("Le fichier doit exporter { territory, lesson } avec un slug et un sourceId.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  await client.query("BEGIN");

  // Un module déjà créé par create-module.mjs n'a besoin que de son slug : les
  // champs absents gardent leur valeur, et la leçon le rend visible.
  const existingTerritory = await client.query(`SELECT "id", "title" FROM "territories" WHERE "slug" = $1`, [entry.territory.slug]);
  let territoryId = existingTerritory.rows[0]?.id;
  const territoryTitle = existingTerritory.rows[0]?.title ?? entry.territory.title;
  if (territoryId) {
    await client.query(
      `UPDATE "territories" SET
         "title" = coalesce($2, "title"),
         "description" = coalesce($3, "description"),
         "outcome" = coalesce($4, "outcome"),
         "duration" = coalesce($5, "duration"),
         "order" = coalesce($6, "order"),
         "archivedAt" = NULL
       WHERE "id" = $1`,
      [
        territoryId,
        entry.territory.title ?? null,
        entry.territory.description ?? null,
        entry.territory.outcome ?? null,
        entry.territory.duration ?? null,
        entry.territory.order ?? null,
      ],
    );
  } else {
    if (!entry.territory.title || !entry.territory.description) {
      console.error("Un nouveau parcours doit fournir au moins un titre et une description.");
      process.exit(1);
    }
    const created = await client.query(
      `INSERT INTO "territories" ("id", "slug", "title", "description", "outcome", "duration", "order", "archivedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, NULL)
       RETURNING "id"`,
      [
        randomUUID(),
        entry.territory.slug,
        entry.territory.title,
        entry.territory.description,
        entry.territory.outcome ?? entry.territory.description,
        entry.territory.duration ?? null,
        entry.territory.order ?? 1,
      ],
    );
    territoryId = created.rows[0].id;
  }

  // Re-importing a lesson keeps its place: only a new lesson gets the next order.
  const existing = await client.query(
    `SELECT "order" FROM "levels" WHERE "territoryId" = $1 AND "sourceId" = $2`,
    [territoryId, entry.lesson.sourceId],
  );
  let order = entry.lesson.order ?? existing.rows[0]?.order;
  if (!order) {
    const highest = await client.query(
      `SELECT coalesce(max("order"), 0)::int AS max FROM "levels" WHERE "territoryId" = $1`,
      [territoryId],
    );
    order = highest.rows[0].max + 1;
  }

  const lesson = await client.query(
    `INSERT INTO "levels"
       ("id", "territoryId", "sourceId", "title", "objective", "lesson", "example", "exercise", "correction", "quiz", "order", "archivedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, NULL)
     ON CONFLICT ("territoryId", "sourceId") DO UPDATE SET
       "title" = EXCLUDED."title",
       "objective" = EXCLUDED."objective",
       "lesson" = EXCLUDED."lesson",
       "example" = EXCLUDED."example",
       "exercise" = EXCLUDED."exercise",
       "correction" = EXCLUDED."correction",
       "quiz" = EXCLUDED."quiz",
       "order" = EXCLUDED."order",
       "archivedAt" = NULL
     RETURNING "id", "order"`,
    [
      randomUUID(),
      territoryId,
      entry.lesson.sourceId,
      entry.lesson.title,
      entry.lesson.objective,
      entry.lesson.lesson,
      entry.lesson.example,
      entry.lesson.exercise,
      entry.lesson.correction,
      JSON.stringify(entry.lesson.quiz ?? []),
      order,
    ],
  );

  await client.query("COMMIT");

  const courses = await client.query(
    `SELECT t."slug", t."title", t."description", t."duration", t."order",
            (SELECT count(*)::int FROM "levels" l WHERE l."territoryId" = t."id" AND l."archivedAt" IS NULL) AS "lessonCount"
     FROM "territories" t
     WHERE t."archivedAt" IS NULL
     ORDER BY t."order"`,
  );

  const index = {
    generatedAt: new Date().toISOString(),
    courseCount: courses.rows.length,
    lessonCount: courses.rows.reduce((total, course) => total + course.lessonCount, 0),
    courses: courses.rows.map((course) => ({
      slug: course.slug,
      title: course.title,
      description: course.description,
      duration: course.duration ?? "",
      lessonCount: course.lessonCount,
    })),
  };

  await writeFile("src/content/curriculum-index.json", `${JSON.stringify(index, null, 2)}\n`, "utf8");

  console.log(
    `Leçon intégrée : « ${entry.lesson.title} » (étape ${lesson.rows[0].order} de « ${territoryTitle} », id ${lesson.rows[0].id}).\n` +
    `Index régénéré : ${index.courseCount} parcours, ${index.lessonCount} leçon(s).`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}

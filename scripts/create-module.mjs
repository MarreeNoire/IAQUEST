import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { config } from "dotenv";
import pg from "pg";

// Crée un parcours encore vide. Il reste archivé — donc invisible sur la carte,
// dans la citadelle et dans l'index — jusqu'à sa première leçon : une île sans
// étape n'a rien à montrer. `insert-lesson.mjs` le rend visible automatiquement.
config({ quiet: true });
config({ path: ".env.local", override: true, quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL est requis pour créer un module.");
  process.exit(1);
}

const target = process.argv[2];
if (!target) {
  console.error("Usage : node scripts/create-module.mjs scripts/lessons/claude-101-module.mjs");
  process.exit(1);
}

const { default: entry } = await import(pathToFileURL(resolve(target)).href);
if (!entry?.slug || !entry?.title) {
  console.error("Le fichier doit exporter { slug, title, description, outcome, duration, order, lessonCount }.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  const existing = await client.query(`SELECT "id", "archivedAt" FROM "territories" WHERE "slug" = $1`, [entry.slug]);
  if (existing.rows.length) {
    console.log(`Le parcours « ${entry.title} » existe déjà (${entry.slug}) : rien à créer.`);
  } else {
    await client.query(
      `INSERT INTO "territories" ("id", "slug", "title", "description", "outcome", "duration", "order", "archivedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, now())`,
      [
        randomUUID(),
        entry.slug,
        entry.title,
        entry.description,
        entry.outcome ?? entry.description,
        entry.duration ?? null,
        entry.order ?? 1,
      ],
    );
    console.log(
      `Module créé : « ${entry.title} » (${entry.slug}), ${entry.lessonCount ?? 0} étape(s) prévue(s). ` +
      "Il restera invisible tant qu'aucune leçon n'y est intégrée.",
    );
  }

  const levels = await client.query(
    `SELECT count(*)::int AS count FROM "levels" l
     JOIN "territories" t ON t."id" = l."territoryId"
     WHERE t."slug" = $1 AND l."archivedAt" IS NULL`,
    [entry.slug],
  );
  console.log(`Leçons visibles dans ce module : ${levels.rows[0].count}.`);
} finally {
  await client.end();
}

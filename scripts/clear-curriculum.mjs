import { mkdir, writeFile } from "node:fs/promises";
import { config } from "dotenv";
import pg from "pg";

// Same environment order as the curriculum sync: local secrets win.
config({ quiet: true });
config({ path: ".env.local", override: true, quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL est requis pour vider le curriculum.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  await client.query("BEGIN");

  const territories = await client.query(`SELECT * FROM "territories" ORDER BY "order"`);
  const levels = await client.query(`SELECT * FROM "levels" ORDER BY "territoryId", "order"`);
  const attempts = await client.query(`SELECT count(*)::int AS count FROM "attempts"`);
  const progress = await client.query(`SELECT count(*)::int AS count FROM "level_progress"`);

  // The editorial source lives in Supabase: the dump is the only copy of what
  // is about to disappear from the mirror, so it is written before any delete.
  await mkdir(".data", { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupPath = `.data/curriculum-backup-${stamp}.json`;
  await writeFile(
    backupPath,
    `${JSON.stringify({
      exportedAt: new Date().toISOString(),
      territories: territories.rows,
      levels: levels.rows,
    }, null, 2)}\n`,
    "utf8",
  );

  // Attempts and level progress cascade from levels, so clearing the mirror
  // also clears every player result attached to those lessons.
  await client.query(`DELETE FROM "territories"`);

  await client.query("COMMIT");

  console.log(
    `Curriculum vidé : ${territories.rowCount} parcours, ${levels.rowCount} leçons supprimés ` +
    `(${attempts.rows[0].count} tentative(s), ${progress.rows[0].count} progression(s) effacées par cascade).\n` +
    `Sauvegarde : ${backupPath}`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}

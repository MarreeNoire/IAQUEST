import { config } from "dotenv";
import pg from "pg";

// Wipes every player-owned row while keeping the badge catalogue and the
// mirrored curriculum. Use it on a test database, or right before a launch.
config({ quiet: true });
config({ path: ".env.local", override: true, quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL est requis pour réinitialiser les joueurs.");
  process.exit(1);
}

if (process.env.NODE_ENV === "production" && !process.argv.includes("--force")) {
  console.error("Refus d’effacer des joueurs en production sans --force.");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  // Every player-owned table is listed so no CASCADE reaches the editorial
  // content. Territories, levels and badges are intentionally preserved.
  const result = await client.query(
    `TRUNCATE TABLE "duel_entries", "attempts", "level_progress", "user_badges", "duels", "profiles", "rate_limits" RESTART IDENTITY`,
  );
  console.log(`Données joueurs effacées (${result.command}). Le curriculum et les badges sont conservés.`);
} finally {
  await client.end();
}

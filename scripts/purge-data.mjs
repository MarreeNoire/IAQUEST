import { config } from "dotenv";
import pg from "pg";

// Same environment order as the curriculum sync: local secrets win.
config({ quiet: true });
config({ path: ".env.local", override: true, quiet: true });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL est requis pour purger les données.");
  process.exit(1);
}

const DUEL_MAX_AGE_DAYS = 30;

const client = new pg.Client({ connectionString });
await client.connect();

try {
  await client.query("BEGIN");

  // Duel history is short-lived: past rooms go away, along with their entries.
  const duels = await client.query(
    `DELETE FROM "duels"
     WHERE "status" <> 'WAITING'
       AND "createdAt" < now() - ($1 || ' days')::interval`,
    [DUEL_MAX_AGE_DAYS],
  );

  const expired = await client.query(
    `UPDATE "duels" SET "status" = 'EXPIRED'
     WHERE "status" = 'WAITING' AND "expiresAt" <= now()`,
  );

  // Rate-limit windows that already reset carry no information.
  const limits = await client.query(`DELETE FROM "rate_limits" WHERE "resetAt" <= now()`);

  await client.query("COMMIT");

  console.log(
    `Purge terminée : ${duels.rowCount} duel(s), ${expired.rowCount} salle(s) expirée(s), ` +
    `${limits.rowCount} compteur(s) de limite. Les comptes sont conservés.`,
  );
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}

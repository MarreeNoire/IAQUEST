import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Configure DATABASE_URL avant de lancer le seed.");
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

const badges = [
  { slug: "first-mission", name: "Premier pas", description: "Terminer ta première mission." },
  { slug: "clear-brief", name: "Brief précis", description: "Obtenir un score de 80 ou plus." },
  { slug: "three-days", name: "Régularité", description: "Apprendre trois jours de suite." },
  { slug: "five-missions", name: "Bâtisseur", description: "Terminer cinq missions." },
  { slug: "duel-winner", name: "Esprit de duel", description: "Gagner un duel." },
];

async function main() {
  // Course content is owned by Supabase and mirrored by `npm run curriculum:sync`.
  // The seed only installs the badge catalogue.
  for (const badge of badges) await db.badge.upsert({ where: { slug: badge.slug }, update: badge, create: badge });
}

main().finally(() => db.$disconnect());

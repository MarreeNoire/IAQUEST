import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { promptQuestDb?: PrismaClient };

function createDatabase() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not configured");
  // Serverless: keep the pool small. Production uses the Supabase transaction
  // pooler (port 6543), which shares connections between functions.
  const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 5000, max: 2 });
  return new PrismaClient({ adapter });
}

function getDatabase() {
  const client = globalForPrisma.promptQuestDb ?? createDatabase();
  if (process.env.NODE_ENV !== "production") globalForPrisma.promptQuestDb = client;
  return client;
}

// Keep builds and the public landing independent from database configuration.
// The first real query still fails explicitly when DATABASE_URL is absent.
export const db = new Proxy({} as PrismaClient, {
  get(_target, property) {
    const client = getDatabase();
    const value = Reflect.get(client, property, client) as unknown;
    return typeof value === "function" ? value.bind(client) : value;
  },
});

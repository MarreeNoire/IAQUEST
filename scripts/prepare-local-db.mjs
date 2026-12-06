import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

mkdirSync(".data", { recursive: true });

if (!existsSync(".env")) {
  const secret = randomBytes(48).toString("base64url");
  writeFileSync(
    ".env",
    `DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:5432/postgres?schema=public"\nSESSION_SECRET="${secret}"\n`,
    { flag: "wx" },
  );
}

console.log("Configuration locale prête. SESSION_SECRET conservé dans .env.");

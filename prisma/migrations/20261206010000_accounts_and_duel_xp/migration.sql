-- Accounts on top of the existing guest profiles, duel XP bookkeeping and a
-- database-backed rate limiter shared by guest creation, login and duels.

ALTER TABLE "profiles" ADD COLUMN "email" TEXT;
ALTER TABLE "profiles" ADD COLUMN "passwordHash" TEXT;
ALTER TABLE "profiles" ADD COLUMN "claimedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "profiles_email_key" ON "profiles"("email");

ALTER TABLE "duel_entries" ADD COLUMN "xpAwarded" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE "rate_limits" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "rate_limits_resetAt_idx" ON "rate_limits"("resetAt");

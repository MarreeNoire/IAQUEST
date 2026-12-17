CREATE TABLE "certifications" (
  "profileId" TEXT NOT NULL,
  "territoryId" TEXT NOT NULL,
  "score" INTEGER NOT NULL,
  "total" INTEGER NOT NULL,
  "code" TEXT NOT NULL,
  "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "certifications_pkey" PRIMARY KEY ("profileId", "territoryId")
);

CREATE UNIQUE INDEX "certifications_code_key" ON "certifications"("code");
CREATE INDEX "certifications_territoryId_idx" ON "certifications"("territoryId");

ALTER TABLE "certifications"
  ADD CONSTRAINT "certifications_profileId_fkey"
  FOREIGN KEY ("profileId") REFERENCES "profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "certifications"
  ADD CONSTRAINT "certifications_territoryId_fkey"
  FOREIGN KEY ("territoryId") REFERENCES "territories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Supabase is the editorial source. The mirror below keeps published content in
-- PostgreSQL, and archives anything unpublished instead of deleting it so that
-- player progress and attempts survive a curriculum change.

ALTER TABLE "territories" ADD COLUMN "duration" TEXT;
ALTER TABLE "territories" ADD COLUMN "archivedAt" TIMESTAMP(3);

ALTER TABLE "levels" ADD COLUMN "sourceId" TEXT;
ALTER TABLE "levels" ADD COLUMN "archivedAt" TIMESTAMP(3);

DROP INDEX "territories_order_key";
DROP INDEX "levels_territoryId_order_key";

CREATE INDEX "territories_order_idx" ON "territories"("order");
CREATE INDEX "territories_archivedAt_idx" ON "territories"("archivedAt");

CREATE INDEX "levels_territoryId_order_idx" ON "levels"("territoryId", "order");
CREATE INDEX "levels_archivedAt_idx" ON "levels"("archivedAt");
CREATE UNIQUE INDEX "levels_territoryId_sourceId_key" ON "levels"("territoryId", "sourceId");

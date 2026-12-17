-- Multiple-choice questions attached to a lesson, stored as a validated JSON array.
ALTER TABLE "levels" ADD COLUMN "quiz" JSONB;

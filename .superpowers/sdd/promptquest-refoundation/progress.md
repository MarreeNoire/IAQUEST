# SDD ledger — plan: docs/superpowers/plans/2026-12-04-promptquest-refoundation.md

## Setup

Ruling: execute in the existing project directory — `git rev-parse` confirms this folder is not a Git repository, so neither a native worktree nor task-start/commit scripts can operate. The user explicitly authorized rebuilding this workspace; do not add Git metadata without need. Cost if wrong: changes are not isolated or commit-tracked.

Pre-flight: Task 1 produces the Prisma client/schema/seed consumed by Task 2; Task 2 domain services are consumed by Task 3 API; Task 3 and Task 4 contracts are consumed by Task 5 UI integration. Task 4 may proceed after the API contract is defined; Task 6 records actual final commands and limits.

Baseline: `npm run build` passed after fixing the prompt state type. Earlier build attempt failed at Google Fonts DNS before compilation; the later authorized-network build completed.

## Tasks

- Task 1: complete; Prisma schema validated and client generated; 5,452-character initial PostgreSQL migration and idempotent seed are prepared. Applying the migration and seed awaits a configured database.
- Task 2: complete; signed guest sessions, validation, scoring, progression, daily attempts, streaks, badges and duel rules implemented.
- Task 3: complete; session, map, attempt, leaderboard and duel routes implemented. Database-backed runtime smoke checks await PostgreSQL configuration.
- Task 4: complete; public landing remains at `/`, original kingdom art and responsive styling retained, demo values labeled, fonts bundled locally.
- Task 5: complete; kingdom, map, mission, profile and arena screens use the API and show unavailable/loading states.
- Task 6: complete; setup and limits documented. `npm audit` reports zero vulnerabilities.

## Verification

- `npm run lint`: passed after the React effect cleanup.
- `npm test`: all six scoring, JSON body and input-size cases passed.
- Prisma `validate` and `generate`: passed using an example connection string; no database connection was attempted.
- `npm run build`: passed with Webpack and one worker. Webpack is selected for Windows junction restrictions; fonts are bundled so builds do not require Google Fonts access.
- Full dependency audit: zero vulnerabilities.
- Local production HTTP smoke check: `/` returned 200; `/api/session` and `/api/leaderboard` returned readable 503 states without `DATABASE_URL`; `/api/map` returned 401 without a guest cookie.
- Not run: applying the migration, seed, or authenticated route flows against a real PostgreSQL instance; this workspace has no `DATABASE_URL`.

## Curriculum extension

- Added a separate design specification and execution plan for the 42-lesson curriculum.
- Added seven original courses with six lessons each, including objectives, plain-language explanations, examples, prompt-writing exercises and indicative corrections.
- Recorded course references on Wikiversité, OpenLearn, OER Commons and FUN-MOOC with their specific reuse limitations in `docs/curriculum/sources-et-licences.md`.
- Extended Prisma seed/schema/API and mission/map interfaces; the illustrated kingdom map now represents all seven learning domains.
- Fresh review found and helped close an exercise/score mismatch. All 42 exercises now ask for a prompt; the UI states that XP grade prompt structure only, and learners compare conceptual correctness against the correction.
- Curriculum test verifies exactly seven domains, six complete lessons each, unique slugs, and prompt-writing consistency.
- `npm run lint`: passed.
- `npm test`: passed, 7/7 tests.
- Prisma validate/generate: passed; the initial migration was regenerated and includes course outcomes and lesson fields.
- `npm audit`: zero vulnerabilities.
- `npm run build`: passed after clearing the generated `.next` directory that had a Windows file lock.
- Database migration and seed application remain unverified because no PostgreSQL `DATABASE_URL` is configured.

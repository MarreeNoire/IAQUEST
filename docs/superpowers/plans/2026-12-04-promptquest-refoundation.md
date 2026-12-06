# PromptQuest Refoundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn PromptQuest from a static game demo into a mobile-first SaaS entry page and a persistent, playable kingdom backed by PostgreSQL.

**Architecture:** Keep the Next.js App Router. Render the public landing at `/`, keep the game at `/app`, and route all game mutations through validated Next.js route handlers. Prisma PostgreSQL stores guest profiles, mission progress, attempts, badges and duels; the browser receives only a signed guest cookie and display data.

**Tech Stack:** Next.js 16.5, React 19.2 and TypeScript; Prisma ORM 7 with PostgreSQL adapter; Zod for route validation; CSS/SVG for the game interface. No external AI or payment provider in this phase.

**Spec:** `docs/superpowers/specs/2026-12-04-promptquest-refoundation-design.md`

## Global Constraints

- Landing page is `/`; the game starts at `/app` and opens seeded missions at `/app/level/[id]`.
- French interface, tutoiement, primary audience beginners and francophone students on mobile.
- Goodgame Empire is a visual reference; all artwork and product names remain original.
- Use first-party SVG/CSS artwork; no copied game assets, false testimonials, or invented live metrics.
- A level is designed for about five minutes; example scores are labeled as examples.
- Keep scoring on the server; use local deterministic scoring until an AI provider is deliberately configured.
- Guest identity is a signed HTTP-only cookie; do not collect email or real names.
- PostgreSQL connection is `DATABASE_URL`; never commit a real connection string or session secret.
- Keep Next.js on the patched 16.x line; use async `params`/`cookies` APIs and Node.js 24 for Prisma ORM 7.
- Keep the app operable by keyboard and at 375 px; respect `prefers-reduced-motion`.

## Review Focus

- A forged or invalid guest cookie must not expose another profile; the session route creates a new guest instead.
- Empty, oversized or malformed prompts must return a readable validation error and award no XP.
- A locked level or exhausted daily allowance must not create an attempt or alter progression.
- Reusing a duel code must not create duplicate entries for one player; a duel completes only after two distinct players submit.
- Missing `DATABASE_URL` must produce an explicit service-unavailable state, not fake persisted success or a crash of the public landing.

---

### Task 1: Stabilize project configuration and Prisma schema

**Files:**
- Modify: `package.json`
- Modify: `prisma/schema.prisma`
- Create: `prisma.config.ts`
- Create: `.env.example`
- Create: `src/lib/server/db.ts`
- Create: `prisma/seed.ts`
- Create: `prisma/migrations/20261204000000_initial/migration.sql`
- Modify: `next.config.mjs`
- Modify: `src/app/app/level/[id]/page.tsx`
- Modify: `package-lock.json`
- Create: `.nvmrc`
- Create or modify: `eslint.config.mjs`

**Interfaces:**
- Consumes: existing PostgreSQL model draft and `site`/curriculum constants.
- Produces: generated Prisma Client from `src/generated/prisma/client`, singleton `db`, and idempotent seed for territories, levels and badges.

- [x] Upgrade to patched Next.js 16.5/React 19.2 without `npm audit fix --force`; adapt route params to async APIs and move linting off the removed `next lint` command.
- [x] Set Node.js 24 as the local runtime target; pin Prisma ORM 7 packages and PostgreSQL adapter; add database scripts.
- [x] Move the database URL into `prisma.config.ts`, configure generator output, and add example-only environment variables.
- [x] Add `LevelProgress`, attempt criteria/feedback, duel state and necessary uniqueness/index constraints to the schema.
- [x] Write the initial SQL migration and an idempotent seed with 42 scenario-based missions and badges.
- [x] Run Prisma validation and client generation; migration application and seed execution await a configured PostgreSQL database.

### Task 2: Add signed guest sessions and server domain services

**Files:**
- Create: `src/lib/server/session.ts`
- Create: `src/lib/server/validation.ts`
- Create: `src/lib/server/progression.ts`
- Create: `src/lib/server/attempts.ts`
- Create: `src/lib/server/duels.ts`
- Modify: `src/lib/scoring.ts`
- Modify: `.env.example`

**Interfaces:**
- Consumes: Prisma singleton from Task 1.
- Produces: `getOrCreateGuest()`, `submitAttempt(profileId, levelId, prompt)`, `createDuel(profileId, objective, prompt)`, `joinDuel(profileId, code, prompt)`, and `playerSnapshot(profileId)`.

- [x] Sign and verify a random guest profile ID with HMAC; set an HTTP-only, SameSite=Lax cookie and `Secure` in production.
- [x] Validate route inputs with Zod and enforce prompt length, current level unlocks, daily lives and per-player duel uniqueness server-side.
- [x] Keep the evaluator deterministic; return score, named criteria and actionable feedback, then persist the attempt and award XP in a transaction.
- [x] Update streaks from UTC calendar dates and award each badge once using the composite profile/badge key.
- [x] Make duel completion depend on two distinct submitted entries and return only fields safe for public display.
- [x] Implement malformed, oversized and unauthorized input guards; authenticated mutation checks await PostgreSQL configuration.

### Task 3: Publish the backend API

**Files:**
- Create: `src/app/api/session/route.ts`
- Create: `src/app/api/map/route.ts`
- Create: `src/app/api/attempts/route.ts`
- Create: `src/app/api/leaderboard/route.ts`
- Create: `src/app/api/duels/route.ts`
- Create: `src/app/api/duels/[code]/route.ts`

**Interfaces:**
- Consumes: validated services from Task 2.
- Produces: JSON endpoints for session, map, attempt, leaderboard and duel lifecycle; errors use `{ error: string }` and appropriate HTTP status.

- [x] Keep database-backed handlers out of build-time execution so the public landing builds without a live database.
- [x] Add GET/POST handlers with explicit status codes and no Prisma objects or secrets in responses.
- [x] Return a readable `503` when `DATABASE_URL` is absent or the database is unreachable.
- [x] Smoke-check the public landing and unauthenticated API states; authenticated database routes await a configured PostgreSQL URL.

### Task 4: Rebuild the kingdom design system and public landing

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/landing.css`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Create: `src/components/LandingMenu.tsx`
- Create: `src/components/PromptChallenge.tsx`
- Create: `src/components/DuelInviteButton.tsx`
- Create or modify: `src/components/KingdomArtwork.tsx`

**Interfaces:**
- Consumes: configuration and demo-only records.
- Produces: a responsive public page with a scripted prompt demo, territory map, duel example, ranked progression, indicative pricing and honest FAQ.

- [x] Define semantic tokens for parchment, forest, readable text, borders, focus and motion.
- [x] Compose the landing so the primary action leads to `/app`, while the logo and map links have clear destinations.
- [x] Use original SVG illustrations and an asymmetric page layout for the medieval strategy-game direction.
- [x] Keep sample scores and prices visibly identified as examples or planned offers.
- [x] Implement the text-first mobile menu with Escape and focus handling; game layouts include 375 px styles.
- [x] Run the dependency audit and production build.

### Task 5: Connect the game screens to persistent data

**Files:**
- Create: `src/components/GameProvider.tsx`
- Create: `src/components/MissionChallenge.tsx`
- Modify: `src/components/GameHUD.tsx`
- Modify: `src/components/AppShell.tsx`
- Modify: `src/app/app/page.tsx`
- Modify: `src/app/app/map/page.tsx`
- Modify: `src/app/app/level/[id]/page.tsx`
- Modify: `src/app/app/arena/page.tsx`
- Modify: `src/app/app/profile/page.tsx`
- Modify: `src/app/app.css`

**Interfaces:**
- Consumes: API contracts from Task 3 and artwork/tokens from Task 4.
- Produces: live player state in HUD, saved attempts and progression, database-backed map/profile/leaderboard, and duels that can be created and joined.

- [x] Bootstrap the anonymous session in the game shell and show loading/error states without replacing the landing.
- [x] Fetch the map/profile/leaderboard from the API and separate empty state from examples.
- [x] Submit a level attempt to the server, then render saved feedback, awarded XP, daily lives and unlocked progress.
- [x] Create and join duels through server routes; show waiting, completed, invalid-code and unavailable states.
- [x] Add accessible status messages, skip links, visible focus and mobile styles to game routes.
- [x] Run the production build; database-backed route checks await PostgreSQL configuration.

### Task 6: Document setup and handoff

**Files:**
- Modify: `README.md`
- Create: `.env.example`
- Modify: `docs/superpowers/specs/2026-12-04-promptquest-refoundation-design.md`
- Modify: `docs/superpowers/plans/2026-12-04-promptquest-refoundation.md`

**Interfaces:**
- Consumes: final commands and environment contract from Tasks 1–5.
- Produces: reproducible local setup and explicit boundaries for database, AI and billing configuration.

- [x] Document Node prerequisites, environment setup, migration, seed, dev server and production build commands.
- [x] Record which parts are persisted, which remain scripted, and what external credentials are still needed.
- [x] Run Prisma validation/generation and the Next production build; migration application awaits a configured database.

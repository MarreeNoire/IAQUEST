# PromptQuest Curriculum Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a structured, original 42-lesson AI curriculum with practical exercises and worked examples to the playable SaaS.

**Architecture:** Store authored curriculum content in a typed source module used by the database seed. Add lesson fields to Prisma, expose them through the map API and render them in mission screens. Add source/license references as documentation, never scrape third-party course bodies.

**Tech Stack:** Next.js 16.5, React 19, TypeScript, Prisma 7, PostgreSQL, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-04-promptquest-curriculum-design.md`

## Global constraints

- Seven domains, six lessons each, about five minutes per lesson.
- French for beginners; use practical school, community and work examples.
- Clearly separate original PromptQuest writing from external source references.
- Never import course text or media unless its specific license permits SaaS use, adaptation and redistribution.
- Keep the database-free landing/build behavior intact.

## Tasks

### 1. Author and validate the curriculum source

- [x] Add `src/content/curriculum.ts` with course metadata and 42 lessons (`objective`, `lesson`, `example`, `exercise`, `correction`).
- [x] Add `src/content/curriculum.test.ts` to check seven domains, six unique lesson slugs per domain, nonempty learning fields, total count 42 and compatibility with prompt-structure scoring.
- [x] Run the curriculum test red before authoring and green after content was added.

### 2. Persist editorial content

- [x] Add `lesson`, `example`, `exercise`, and `correction` text fields to Prisma `Level` and a course outcome to `Territory`.
- [x] Use the curriculum module as seed input; upsert course and lesson metadata without overwriting player progress.
- [x] Regenerate Prisma Client, validate schema, and regenerate the initial migration SQL.
- [x] Keep the seed aligned with the typed source; no database connection was attempted.

### 3. Deliver content to the player

- [x] Extend map response types and data with lesson content.
- [x] Render the lesson, example, activity and worked correction in mission detail; disclose the answer after an attempt.
- [x] Show seven course descriptions, outcomes and completion counts on the world map; make all seven visible on the illustrated kingdom map.
- [x] Keep responsive and accessible headings, lists, status and controls.

### 4. Record sourcing and handoff

- [x] Add a researched source/license register at `docs/curriculum/sources-et-licences.md`.
- [x] Explain compatibility for a commercial SaaS, attribution and share-alike requirements.
- [x] Run lint, all focused tests, Prisma validate/generate, dependency audit and production build.
- [x] Update this plan and the Superpowers progress ledger with the actual results and database limitation.

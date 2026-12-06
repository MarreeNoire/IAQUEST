# Cours originaux IAMODE Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer les liens Claude Academy du produit par 7 parcours de formation IAMODE autonomes couvrant 89 leçons avec explication, exemple, exercice et correction originaux.

**Architecture:** Des modules pédagogiques typés alimentent le seed Prisma et la migration Supabase. Une page de cours authentifiée récupère un seul niveau à la fois, affiche son contenu et envoie la réponse à l’évaluateur existant. La carte garde les territoires, les étapes et les XP, sans liens externes.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Prisma 7/PostgreSQL, Supabase SQL.

**Spec:** `docs/superpowers/specs/2026-12-05-iamode-original-curriculum-design.md`

## Global Constraints

- Aucun lien `academy.claude.com` ne reste dans l’interface ou les données actives.
- Chaque étape fournit objectif, explication, exemple, exercice et correction rédigés pour IAMODE.
- Le contenu source d’Anthropic n’est pas recopié, traduit ou paraphrasé.
- Les réponses d’exercice respectent la limite existante de 1 200 caractères.
- L’ordre des étapes et leurs IDs restent stables pour conserver les progressions.

## Review Focus

- Une session invalide ne doit pas révéler le contenu d’une leçon protégée.
- Une étape d’un autre parcours ne doit pas être déverrouillée par une progression globale.
- Une leçon publiée sans correction ou exercice ne doit pas être intégrée.
- Les chemins d’import et d’API ne doivent pas renvoyer une URL Anthropic.
- La migration doit conserver `level_progress` et `attempts` même en retirant l’ancienne colonne URL.

---

### Task 1: Author the IAMODE curriculum

**Files:**
- Create: `src/content/course-types.ts`
- Create: `src/content/courses/foundations-and-collaboration.ts`
- Create: `src/content/courses/ai-literacy.ts`
- Create: `src/content/courses/agents-and-building.ts`
- Modify: `src/content/curriculum.ts`

**Interfaces:**
- Produces `Course`, `Lesson`, `courses`, and `curriculumLessonCount` for persistence and UI.
- Each lesson contains `objective`, `lesson`, `example`, `exercise`, and `correction`.

- [ ] Write the seven original courses, preserving 13, 12, 14, 13, 14, 10, and 13 lesson positions respectively.
- [ ] Add a content completeness check for all 89 lessons and all five text fields.
- [ ] Keep internal IDs stable while replacing user-facing course and lesson titles.

### Task 2: Persist course content and remove external source fields

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `prisma/migrations/20261205000000_remove_academy_links/migration.sql`
- Modify: `prisma/seed.ts`
- Modify: `scripts/export-supabase-curriculum.mjs`
- Create/update: `supabase/migrations/20261205020000_iamode_original_curriculum.sql`

**Interfaces:**
- Consumes the typed course modules from Task 1.
- Produces Prisma levels with original course content and a Supabase mirror with matching title/content fields.

- [ ] Seed the five pedagogical fields into Prisma without `academyUrl`.
- [ ] Remove `academy_url` from Prisma and add the SQL migration while preserving level IDs and progress rows.
- [ ] Replace Supabase placeholders with the original content, add matching content columns where needed, and drop `source_url`.
- [ ] Regenerate the Prisma client.

### Task 3: Teach and assess inside PromptQuest

**Files:**
- Create: `src/app/api/lessons/[id]/route.ts`
- Modify: `src/app/api/map/route.ts`
- Modify: `src/components/GameProvider.tsx`
- Create: `src/components/CourseLesson.tsx`
- Delete: `src/components/AcademyLesson.tsx`
- Modify: `src/app/app/level/[id]/page.tsx`
- Modify: `src/lib/server/attempts.ts`
- Delete: `src/app/api/academy/complete/route.ts`
- Delete: `src/lib/server/academy-progress.ts`

**Interfaces:**
- `GET /api/lessons/:id` requires a valid session and returns a single lesson plus unlock/completion state.
- `/api/attempts` evaluates the lesson exercise and records progress/XP as it does for other PromptQuest missions.

- [ ] Return course duration and lesson counts from the map without Academy fields.
- [ ] Load one lesson at a time through the authenticated route.
- [ ] Render lesson objective, explanation, example, exercise, feedback, and correction in the app.
- [ ] Evaluate course steps within their own territory, matching the map’s unlock order.
- [ ] Remove direct completion that awards XP without an exercise response.

### Task 4: Remove external calls from the learner experience

**Files:**
- Modify: `src/app/page.tsx`
- Modify: `src/app/app/map/page.tsx`
- Modify: `src/app/app.css`
- Modify: `src/app/landing.css`
- Modify: `docs/curriculum/sources-et-licences.md`

- [ ] Replace Claude Academy product copy with IAMODE course copy.
- [ ] Replace lesson CTAs with in-app course navigation.
- [ ] Describe the new course provenance and original authorship.
- [ ] Inspect active source paths and migrations for any still-published outbound Academy URL.

## Execution Notes

- The user explicitly chose original IAMODE courses and authorized implementation; no additional design approval is needed.
- Do not run tests or add tests in this task. Inspect the finished changes statically and report that automated checks were not run.
- Do not apply an external Supabase migration until its target project and credentials are confirmed from existing linked configuration; never print credentials.

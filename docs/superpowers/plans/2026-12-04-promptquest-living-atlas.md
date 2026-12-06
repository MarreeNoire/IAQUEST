# PromptQuest Living Atlas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refondre l’expérience visuelle de PromptQuest autour d’un atlas isométrique vivant, d’une landing narrative au scroll et d’un espace de jeu cohérent.

**Architecture:** Garder Next.js, Prisma, routes et flux existants. Ajouter une scène isométrique de vraie géométrie WebGL via l’API native et un récit de landing qui pilote la caméra avec le progrès du scroll natif. Réutiliser scène, tokens et composants sur la citadelle, la campagne, les missions, l’arène et le profil.

**Tech Stack:** Next.js 16, React 19, TypeScript, CSS existant, WebGL natif avec fallback 2D, polices Archivo / Atkinson Hyperlegible / IBM Plex Mono déjà installées. Aucune dépendance externe nouvelle.

**Spec:** `docs/superpowers/specs/2026-12-04-promptquest-living-atlas-design.md`

## Global Constraints

- Conserver la landing SaaS à `/` avant les pages de jeu `/app`.
- Préserver les pages, routes API, contenu de cours, scoring, sessions, progression, duels et classement.
- Ne supprimer aucun fichier ni aucune route.
- Pas de moteur 3D tiers, image distante, nouvelle dépendance ou donnée marketing inventée. L’API WebGL native est autorisée.
- Le scroll reste natif ; `prefers-reduced-motion` présente un état fixe.
- Canvas limité à un DPR maximal de 1.5 et rendu suspendu quand il est hors écran.
- À 320 px, le contenu doit se réorganiser sans défilement horizontal.
- Aucun test automatisé ne sera ajouté ou lancé sans demande ; validation par lint/build et revue visuelle.

## Review Focus

1. `prefers-reduced-motion` activé : le récit et le choix de région restent entièrement compréhensibles sans animation.
2. WebGL indisponible : le contenu HTML et la carte 2D de secours restent utilisables.
3. Largeur de 320 px : le récit, le formulaire de mission et la navigation restent lisibles sans défilement horizontal.
4. Clavier : les régions et actions ont des contrôles HTML avec focus visible ; le Canvas ne devient pas un contrôle opaque.
5. API lente ou erreur : les états chargement/erreur déjà exposés par le provider restent visibles dans la nouvelle mise en page.

---

### Task 1: Scène isométrique et récit piloté par le scroll

**Files:**
- Create `src/components/RealmScene3D.tsx`
- Create `src/components/ScrollAtlasStory.tsx`
- Create `src/app/refoundation.css`

**Interfaces:**
- `RealmScene3D({ progress, selectedRegion, onSelectRegion, regions, interactive })` dessine le paysage 3D procédural ; les liens de région restent rendus dans le DOM parent.
- `ScrollAtlasStory({ chapters, regions })` rend les chapitres HTML et fournit un progress de 0 à 1 au décor épinglé.

- [ ] Ajouter une scène WebGL orthographique avec géométrie de terrain, routes, eau, arbres, forteresse et sept bâtiments nommés depuis les territoires actuels.
- [ ] Interpoler la caméra et les mises en évidence depuis la progression du scroll ; dessiner via `requestAnimationFrame` et suspendre hors écran.
- [ ] Gérer le redimensionnement, le DPR limité, `prefers-reduced-motion` et le fallback 2D.
- [ ] Ajouter le récit de chapitres en DOM avec progress discret et liens accessibles.
- [ ] Inspecter la scène à 1440 px et 390 px avec une vérification locale du rendu.

### Task 2: Landing SaaS immersive

**Files:**
- Modify `src/app/page.tsx`
- Modify `src/app/landing.css`
- Use `src/components/ScrollAtlasStory.tsx` and `src/components/RealmScene3D.tsx`

- [ ] Recomposer hero, récit de la carte, mission, arène, tarifs, FAQ et CTA final autour du paysage, en gardant les informations vérifiées et les ancres utiles.
- [ ] Faire suivre le scroll au cadrage des chapitres sur desktop ; empiler le récit et utiliser une carte stable sur petits écrans.
- [ ] Préserver le lien vers la première mission et tous les CTA fonctionnels.
- [ ] Vérifier la navigation au clavier, les ancres et l’état mouvement réduit dans le navigateur.

### Task 3: Citadelle et campagne jouables

**Files:**
- Modify `src/app/app/page.tsx`
- Modify `src/app/app/map/page.tsx`
- Modify `src/app/app.css`
- Use `RealmScene3D` pour la vue de carte

- [ ] Remplacer la grille fixe à trois colonnes par une composition carte + journal de mission, responsive.
- [ ] Relier le choix tactile/clavier d’un domaine à la scène et à l’inspecteur existant.
- [ ] Rendre `/app/map` comme une campagne spatiale lisible, avec les sept domaines et leurs liens d’étapes.
- [ ] Garder les données provenant de `useGame`, le verrouillage, la progression et le CTA de mission.
- [ ] Vérifier la sélection des domaines, la navigation et les états de données manquantes dans le navigateur.

### Task 4: Mission, arène, profil et système visuel commun

**Files:**
- Modify `src/components/AppShell.tsx`
- Modify `src/components/GameHUD.tsx`
- Modify `src/components/GameNavigation.tsx`
- Modify `src/components/MissionChallenge.tsx`
- Modify `src/app/app/arena/page.tsx`
- Modify `src/app/app/profile/page.tsx`
- Modify `src/app/globals.css`
- Modify `src/app/ui-ux.css`
- Modify `src/app/layout.tsx` si nécessaire pour charger les tokens/styles, sans ajouter de polices externes

- [ ] Unifier HUD, ressources, navigation, contenu et commandes autour des matériaux et tokens de l’atlas.
- [ ] Rendre le cours et l’exercice immédiatement visibles, en gardant soumission, retour, corrigé et progression tels quels.
- [ ] Habiller création/join de duel et profil avec les mêmes règles de hiérarchie et de contraste.
- [ ] Couvrir clavier, focus visible, états, contrastes, mobile et mouvement réduit.
- [ ] Inspecter toutes les routes de jeu principales en grand écran et mobile.

### Task 5: Validation de livraison

**Files:**
- Relire tous les fichiers précédents et la spec.

- [ ] Exécuter `npm run lint`.
- [ ] Exécuter `npm run build`.
- [ ] Vérifier visuellement `/`, `/app`, `/app/map`, `/app/level/[id]`, `/app/arena` et `/app/profile` avec la base locale.
- [ ] Vérifier le comportement responsive et le mouvement réduit dans le navigateur.
- [ ] Corriger toute régression de contenu ou de navigation relevée par la revue visuelle.

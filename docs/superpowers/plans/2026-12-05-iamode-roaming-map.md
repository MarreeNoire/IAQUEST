# Carte du royaume explorable — plan d’implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer la carte linéaire de `/app/map` par une île 3D explorable, avec un pion déplaçable, une caméra libre, une ambiance propre à chaque parcours et un repli accessible sans WebGL.

**Architecture:** Un modèle de monde pur et testable (`map-world.ts`) décrit le relief, le chemin, les dalles, le décor et la variation par parcours. Un second module pur (`map-motion.ts`) porte les mathématiques de déplacement et de caméra. `WorldMap3D` rend ce monde avec React Three Fiber, un pion, une caméra tierce personne et des contrôles clavier/pointeur/tactile. La page `/app/map` devient une scène plein cadre avec surimpressions, mini-carte, fiche de leçon et vue liste de repli.

**Tech Stack:** Next.js 16, React 19, TypeScript, Three.js, `@react-three/fiber`, CSS existant (`refoundation.css`), `node:test` + `tsx`.

**Spec:** `docs/superpowers/specs/2026-12-05-iamode-roaming-map-design.md`

## Global Constraints

- Aucun dépôt git n’est initialisé dans ce dossier : pas d’étape de commit. Chaque tâche se termine par `npm test`, `npm run lint` ou `npm run build` selon ce qui est indiqué.
- Avant d’écrire du code Next.js, lire le guide local dans `node_modules/next/dist/docs/` (règle `AGENTS.md`).
- Aucune nouvelle dépendance, aucun asset 3D externe, aucun service.
- Ne pas toucher aux routes API, à la progression, aux sessions, aux duels ni aux données de cours.
- Interface en français ; conserver les libellés existants quand ils existent.
- Une carte par parcours ; même relief et même tracé, mais décor, palette et landmark dérivés du slug du parcours.
- Carte plein cadre entre le HUD et la navigation ; pas de défilement vertical sur desktop.
- Le décor ne bloque jamais le pion ; seule la limite de l’île arrête le déplacement.
- Cibles tactiles ≥ 44 px, focus visible, contraste AA, `prefers-reduced-motion` respecté.
- Toutes les dalles restent tabulables ; le focus sur une dalle hors champ recentre la caméra.
- `dpr` plafonné à 1,6 ; décor instancié ; rendu suspendu hors écran ou onglet caché.
- Commandes PowerShell sur Windows ; base locale via `npm run db:local:start` si nécessaire.

## Review Focus

1. **Bord de l’île.** Le pion ne doit jamais sortir sur l’eau ni rester bloqué au bord ; attendu : il glisse le long de la limite et reste sur l’herbe. Test dans Task 2.
2. **Glisser la caméra vs cliquer une dalle.** Un glissement ne doit pas déclencher un voyage ; attendu : aucun déplacement ni sélection sur un drag. Test dans Task 2, vérification manuelle Task 4.
3. **Changement de parcours pendant une auto-marche.** Pion, caméra et cible doivent repartir sur le nouveau parcours ; attendu : aucun voyage vers une dalle de l’ancien parcours. Test dans Task 2, vérification manuelle Task 4.
4. **Focus clavier sur une dalle hors champ.** Le bouton doit devenir visible et la caméra le rejoindre, sans piéger le focus ; vérification manuelle Task 5.
5. **WebGL indisponible ou mouvement réduit.** La carte doit rester entièrement jouable via la vue liste ; vérification manuelle Task 6 et Task 7.

---

### Task 1: Modèle de monde pur

**Files:**
- Create: `src/lib/map-world.ts`
- Test: `src/lib/map-world.test.ts`

**Interfaces:**
- Consumes: rien.
- Produces:
  ```ts
  export type Vec2 = { x: number; z: number };
  export type MapPad = { index: number; t: number; x: number; z: number; y: number };
  export type MapPalette = {
    accent: string; accentSoft: string; water: string; leaf: string; leafLight: string;
    rock: string; ground: string; groundDark: string; sand: string;
  };
  export type MapLandmark = "castle" | "tower" | "mill" | "observatory";
  export type MapDecor = {
    trees: Array<{ x: number; z: number; scale: number; tone: number }>;
    rocks: Array<{ x: number; z: number; scale: number }>;
    grass: Array<{ x: number; z: number; scale: number }>;
  };
  export type MapWorld = {
    slug: string; seed: number; lessonCount: number; islandRadius: number; waterLevel: number;
    palette: MapPalette; landmark: MapLandmark; pads: MapPad[];
    landmarkPosition: { x: number; z: number; y: number };
    spawn: { x: number; z: number; heading: number }; decor: MapDecor;
    heightAt: (x: number, z: number) => number;
    pathPointAt: (t: number) => Vec2;
    pathHeadingAt: (t: number) => number;
  };
  export function hashSeed(input: string): number;
  export function terrainHeight(x: number, z: number): number;
  export function pathPointAt(t: number): Vec2;
  export function createWorld(slug: string, lessonCount: number): MapWorld;
  export function clampToIsland(x: number, z: number, radius: number): Vec2;
  export function nearestPad(world: MapWorld, x: number, z: number): { index: number; distance: number };
  ```

- [ ] **Step 1: Write the failing tests**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld, hashSeed, nearestPad, clampToIsland, terrainHeight, pathPointAt } from "@/lib/map-world";

test("hashSeed est stable et distingue deux slugs", () => {
  assert.equal(hashSeed("assistant-practice"), hashSeed("assistant-practice"));
  assert.notEqual(hashSeed("assistant-practice"), hashSeed("code-agent"));
});

test("createWorld est déterministe et varie par parcours", () => {
  const a = createWorld("assistant-practice", 13);
  const b = createWorld("assistant-practice", 13);
  const c = createWorld("code-agent", 12);
  assert.deepEqual(a.pads, b.pads);
  assert.deepEqual(a.decor, b.decor);
  assert.deepEqual(a.palette, b.palette);
  assert.equal(a.landmark, b.landmark);
  assert.notEqual(a.seed, c.seed);
});

test("le terrain est continu, émergé au centre et sous l’eau au bord", () => {
  assert.ok(terrainHeight(0, 0) > 0.5);
  assert.ok(terrainHeight(50, 0) < -0.3);
  for (let x = -40; x <= 40; x += 2) {
    for (let z = -40; z <= 40; z += 2) {
      assert.ok(Math.abs(terrainHeight(x + 2, z) - terrainHeight(x, z)) < 1.6);
    }
  }
});

test("les dalles suivent le chemin, le relief et restent sur l’île", () => {
  const world = createWorld("assistant-practice", 13);
  assert.equal(world.pads.length, 13);
  for (let index = 0; index < world.pads.length; index += 1) {
    const pad = world.pads[index];
    assert.ok(Math.hypot(pad.x, pad.z) < world.islandRadius);
    assert.ok(Math.abs(pad.y - world.heightAt(pad.x, pad.z)) < 1e-9);
    if (index > 0) assert.ok(pad.t > world.pads[index - 1].t);
  }
  assert.ok(Math.hypot(pathPointAt(0).x, pathPointAt(0).z) < world.islandRadius);
  assert.ok(Math.hypot(pathPointAt(1).x, pathPointAt(1).z) < world.islandRadius);
});

test("le décor évite le chemin, les dalles et le bord", () => {
  const world = createWorld("assistant-practice", 13);
  const samples = Array.from({ length: 80 }, (_, index) => world.pathPointAt(index / 79));
  for (const tree of world.decor.trees) {
    assert.ok(Math.hypot(tree.x, tree.z) < 40);
    const distance = Math.min(...samples.map((point) => Math.hypot(tree.x - point.x, tree.z - point.z)));
    assert.ok(distance > 3);
    for (const pad of world.pads) assert.ok(Math.hypot(tree.x - pad.x, tree.z - pad.z) > 2.8);
  }
});

test("clampToIsland et nearestPad répondent correctement", () => {
  const clamped = clampToIsland(100, 0, 42);
  assert.ok(Math.hypot(clamped.x, clamped.z) <= 42);
  const world = createWorld("assistant-practice", 13);
  const pad = world.pads[4];
  const nearest = nearestPad(world, pad.x, pad.z);
  assert.equal(nearest.index, 4);
  assert.ok(nearest.distance < 1e-9);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx tsx --test src/lib/map-world.test.ts`
Expected: FAIL, module `@/lib/map-world` introuvable.

- [ ] **Step 3: Implement `src/lib/map-world.ts`**

Constantes : `ISLAND_RADIUS = 46`, `WATER_LEVEL = -0.45`, rayon de jeu `42`.

`hashSeed` : FNV-1a 32 bits sur les caractères du slug.

`terrainHeight(x, z)` : bruit de valeur déterministe à deux échelles (`0.018` et `0.055`), base `2.2` avec des amplitudes `0.8` et `0.3`, puis fondu radial avec `smoothstep(39, 51, r)` qui descend vers `-3.2`. Le centre doit rester au-dessus de `0.5`, le bord sous `-0.3` ; le rayon jouable reste `42`, encore sur la terre ferme.

Chemin : points de contrôle 2D dans un rayon de 34, du sud au nord, puis Catmull-Rom avec extrémités dupliquées. Fournir `pathPointAt(t)` et `pathHeadingAt(t)` (échantillon `t ± 0.001`, `atan2(dx, dz)`).

Dalles : `t = 0.03 + 0.9 * index / (lessonCount - 1)`, `x/z` sur le chemin, `y = terrainHeight(x, z)`.

`spawn` : reculer de 2,2 unités derrière la première dalle le long du chemin ; `heading` = cap du chemin.

Décor : PRNG `mulberry32(seed)` ; 70 arbres, 22 rochers, 140 touffes. Rejeter un point si `r > 40`, `terrainHeight < 0.2`, distance au chemin < 3,4, distance à une dalle < 3,2 ou distance au landmark < 6. Tons d’arbre `0..2`.

Palette : tableau de 7 palettes (accent, accent doux, eau, feuillage clair/foncé, roche, sol clair/foncé, sable) ; choisir avec `seed % 7`. Landmark : `["castle", "tower", "mill", "observatory"][seed % 4]`, posé à `pathPointAt(1)` reculé de 4 unités vers le nord, avec `y = terrainHeight(x, z)` ; exposer cette position dans `landmarkPosition`.

`clampToIsland` : si `r > radius`, ramener le point sur le cercle. `nearestPad` : distance euclidienne `x/z`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx tsx --test src/lib/map-world.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 5: Type-check the module**

Run: `npx tsc --noEmit`
Expected: aucune erreur.

---

### Task 2: Mathématiques de déplacement et de caméra

**Files:**
- Create: `src/lib/map-motion.ts`
- Test: `src/lib/map-motion.test.ts`

**Interfaces:**
- Consumes: `MapWorld`, `Vec2` de Task 1.
- Produces:
  ```ts
  export type MoveInput = { forward: number; strafe: number; run: boolean };
  export type CameraBasis = { forward: Vec2; right: Vec2 };
  export function cameraBasis(yaw: number): CameraBasis;
  export function moveOnIsland(
    position: Vec2, input: MoveInput, yaw: number, dt: number, radius: number,
    walkSpeed?: number, runSpeed?: number,
  ): Vec2;
  export function cameraPosition(
    target: { x: number; y: number; z: number }, yaw: number, pitch: number, distance: number,
  ): { x: number; y: number; z: number };
  export function stepToward(
    position: Vec2, target: Vec2, speed: number, dt: number,
  ): { position: Vec2; arrived: boolean };
  export function spawnForIndex(world: MapWorld, index: number): { x: number; z: number; heading: number };
  export function headingTo(from: Vec2, to: Vec2): number;
  export function isDragGesture(dx: number, dy: number): boolean;
  ```

- [ ] **Step 1: Write the failing tests**

```ts
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "@/lib/map-world";
import { cameraBasis, cameraPosition, headingTo, isDragGesture, moveOnIsland, spawnForIndex, stepToward } from "@/lib/map-motion";

test("cameraBasis oriente l’avant vers -Z et la droite vers +X à yaw 0", () => {
  const basis = cameraBasis(0);
  assert.deepEqual(basis.forward, { x: 0, z: -1 });
  assert.deepEqual(basis.right, { x: 1, z: 0 });
});

test("moveOnIsland est relatif à la caméra, normalise la diagonale et court plus vite", () => {
  const walk = moveOnIsland({ x: 0, z: 0 }, { forward: 1, strafe: 0, run: false }, 0, 1, 42);
  assert.ok(Math.abs(walk.z + 6) < 1e-9);
  const diagonal = moveOnIsland({ x: 0, z: 0 }, { forward: 1, strafe: 1, run: false }, 0, 1, 42);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 6) < 1e-9);
  const run = moveOnIsland({ x: 0, z: 0 }, { forward: 1, strafe: 0, run: true }, 0, 1, 42);
  assert.ok(Math.abs(run.z + 10) < 1e-9);
});

test("moveOnIsland ne sort pas du rayon de l’île", () => {
  const result = moveOnIsland({ x: 41.9, z: 0 }, { forward: 0, strafe: 1, run: true }, 0, 1, 42);
  assert.ok(Math.hypot(result.x, result.z) <= 42 + 1e-9);
});

test("cameraPosition garde la distance demandée et reste au-dessus de la cible", () => {
  const camera = cameraPosition({ x: 0, y: 1, z: 0 }, 0, 0.5, 18);
  assert.ok(Math.abs(Math.hypot(camera.x, camera.y - 1, camera.z) - 18) < 1e-9);
  assert.ok(camera.y > 1);
  assert.ok(camera.z > 0);
});

test("stepToward s’arrête pile sur la cible", () => {
  const arrival = stepToward({ x: 0, z: 0 }, { x: 1, z: 0 }, 2, 1);
  assert.deepEqual(arrival.position, { x: 1, z: 0 });
  assert.equal(arrival.arrived, true);
  const partial = stepToward({ x: 0, z: 0 }, { x: 10, z: 0 }, 2, 1);
  assert.deepEqual(partial.position, { x: 2, z: 0 });
  assert.equal(partial.arrived, false);
});

test("spawnForIndex place le pion derrière la dalle choisie", () => {
  const world = createWorld("assistant-practice", 13);
  const spawn = spawnForIndex(world, 3);
  const pad = world.pads[3];
  assert.ok(Math.hypot(spawn.x - pad.x, spawn.z - pad.z) < 3);
  assert.ok(Number.isFinite(spawn.heading));
});

test("headingTo et isDragGesture", () => {
  assert.ok(Math.abs(headingTo({ x: 0, z: 0 }, { x: 0, z: 1 })) < 1e-9);
  assert.equal(isDragGesture(4, 4), false);
  assert.equal(isDragGesture(10, 2), true);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx tsx --test src/lib/map-motion.test.ts`
Expected: FAIL, module `@/lib/map-motion` introuvable.

- [ ] **Step 3: Implement `src/lib/map-motion.ts`**

- `cameraBasis(yaw)` : `forward = { x: -Math.sin(yaw), z: -Math.cos(yaw) }`, `right = { x: Math.cos(yaw), z: -Math.sin(yaw) }`.
- `moveOnIsland` : combiner `forward * input.forward + right * input.strafe`, normaliser si la longueur dépasse 1, multiplier par `run ? runSpeed : walkSpeed` (défauts 6 et 10) et `dt`, puis `clampToIsland`.
- `cameraPosition` : cible + `(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)) * distance`, avec `pitch` borné `0.15..1.15` et `distance` borné `8..40`.
- `stepToward` : si la distance restante est inférieure ou égale à `speed * dt`, retourner la cible avec `arrived: true`.
- `spawnForIndex` : si l’index est valide, reculer de 2,2 unités derrière la dalle selon `pathHeadingAt(pad.t)` ; sinon retourner `world.spawn`.
- `headingTo` : `Math.atan2(to.x - from.x, to.z - from.z)`.
- `isDragGesture` : `Math.hypot(dx, dy) > 6`.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npx tsx --test src/lib/map-motion.test.ts`
Expected: PASS, 7 tests.

- [ ] **Step 5: Run the full test suite**

Run: `npm test`
Expected: PASS, tests existants + nouveaux.

---

### Task 3: Scène statique du monde

**Files:**
- Create: `src/components/WorldMap3D.tsx`
- Modify: `src/app/app/map/page.tsx` (branchement minimal)
- Modify: `src/app/refoundation.css` (classes de scène)

**Interfaces:**
- Consumes: `createWorld`, `MapWorld`, `MapPad` (Task 1) ; `useReducedMotion`.
- Produces:
  ```ts
  export type WorldNodeView = {
    id: string; title: string; order: number; unlocked: boolean; completed: boolean; isNext: boolean;
  };
  export function WorldMap3D(props: {
    courseSlug: string;
    nodes: WorldNodeView[];
    selected: number;
    onSelect: (index: number) => void;
    onFallback: () => void;
  }): React.ReactElement | null;
  ```

- [ ] **Step 1: Create the WebGL and motion hooks**

Dans `src/components/WorldMap3D.tsx`, ajouter :

```ts
function supportsWebGL(): boolean;
function useReducedMotion(): boolean;
```

`supportsWebGL` teste `document.createElement("canvas").getContext("webgl2") ?? getContext("webgl")` dans un `try/catch`. `useReducedMotion` écoute `matchMedia("(prefers-reduced-motion: reduce)")` et retourne l’état courant.

- [ ] **Step 2: Create the static scene**

Composants internes :

- `Terrain` : `PlaneGeometry(120, 120, 96, 96)` déplacée par `world.heightAt`, couleurs de sommets (sable près de l’eau, herbe, roche en altitude), `flatShading`.
- `PathRibbon` : ruban de 160 segments le long de `world.pathPointAt`, hauteur `world.heightAt + 0.06`, bordure plus large et plus sombre.
- `Water` : disque de rayon 70 à `world.waterLevel`, couleur `palette.water`.
- `Decor` : trois `instancedMesh` (troncs, feuillages, rochers) et un pour les touffes, matrices calculées avec `useLayoutEffect`.
- `Landmark` : quatre variantes simples (`Castle`, `Tower`, `Mill`, `Observatory`) construites avec des primitives, posées au bout du chemin.
- `Pads` : cylindres de pierre à `pad.y`, halo doré pour `isNext`, cadenas pour verrouillée, coche pour terminée, `onClick` → `onSelect(index)`.
- `MapLabels` : boutons HTML projetés sur les dalles, mêmes états que l’ancien `levelmap-node` ; tous les boutons restent dans le DOM.
- `WorldLights` : ambiante, hémisphérique, directionnelle chaude, brouillard.

Le `Canvas` utilise `dpr={[1, 1.6]}`, `camera={{ position: [0, 54, 58], fov: 50, far: 220 }}`, `gl={{ antialias: true }}` et `frameloop` piloté par un état `active` initialisé à `true`.

- [ ] **Step 3: Add the offscreen pause and fallback**

`WorldMap3D` :

- Au montage, appeler `supportsWebGL()` ; si faux, appeler `onFallback()` et rendre un message `La carte 3D n’est pas disponible.`.
- Envelopper le `Canvas` dans un `SceneErrorBoundary` (classe React) dont `componentDidCatch` appelle `onFallback()`.
- `IntersectionObserver` sur la scène + `document.visibilitychange` : `frameloop="always"` seulement si visible et onglet actif, sinon `"never"`.

- [ ] **Step 4: Wire the page minimally**

Dans `src/app/app/map/page.tsx`, remplacer l’import `LevelMap3D` par `WorldMap3D`, passer `courseSlug={territory.slug}` et ajouter un état `fallback`. En attendant Task 6, le repli affiche `<p className="service-state">La carte 3D n’est pas disponible.</p>`.

- [ ] **Step 5: Add the stage CSS**

Dans `src/app/refoundation.css`, ajouter :

```css
.worldmap-stage { position: absolute; inset: 0; }
.worldmap-canvas { position: absolute; inset: 0; }
.worldmap-labels { position: absolute; inset: 0; z-index: 2; pointer-events: none; }
.worldmap-label { position: absolute; top: 0; left: 0; width: 44px; height: 44px; /* mêmes états que levelmap-node */ }
```

Conserver les anciennes classes `.levelmap-*` jusqu’à Task 6.

- [ ] **Step 6: Verify**

Run: `npm run lint`
Expected: aucune erreur.

Run: `npm run build`
Expected: build réussi.

Run: `npm run dev`, ouvrir `http://localhost:3000/app/map`.
Expected: terrain, chemin, décor, landmark et dalles visibles ; aucun message d’erreur WebGL dans la console. Si la base n’est pas lancée : `npm run db:local:start` dans un autre terminal.

---

### Task 4: Pion, caméra et commandes

**Files:**
- Modify: `src/components/WorldMap3D.tsx`
- Modify: `src/app/app/map/page.tsx` (si un prop de recentrage est nécessaire)

**Interfaces:**
- Consumes: `moveOnIsland`, `cameraPosition`, `stepToward`, `spawnForIndex`, `headingTo`, `isDragGesture`, `nearestPad` (Tasks 1–2).
- Produces: aucun export public nouveau ; le comportement interactif de `WorldMap3D` et un type interne
  `type CameraApi = { recenter: () => void; zoomIn: () => void; zoomOut: () => void };` partagé avec Task 5.

- [ ] **Step 1: Add the player and camera state**

Dans `WorldMap3D` :

```ts
const initial = spawnForIndex(world, Math.max(0, selected));
const playerRef = useRef({ x: initial.x, z: initial.z, heading: initial.heading });
const inputRef = useRef({ forward: 0, strafe: 0, run: false, joyX: 0, joyY: 0 });
const cameraRef = useRef({ yaw: initial.heading + Math.PI, pitch: 0.55, distance: 18 });
const travelRef = useRef<{ index: number; x: number; z: number } | null>(null);
const focusRef = useRef<{ x: number; z: number } | null>(null);
const nearRef = useRef(-1);
const suppressClickRef = useRef(false);
const onSelectRef = useRef(onSelect);
onSelectRef.current = onSelect;
```

- [ ] **Step 2: Implement the player loop**

Composant `Player` :

- Groupe `ref`, membres animés (jambes, bras), ombre portée ronde.
- À chaque frame : si `travelRef` est actif et qu’aucune entrée manuelle n’est présente, `stepToward` vers la cible à 7 unités/s ; sinon `moveOnIsland` avec `dt` borné à 0,05.
- Mettre à jour `playerRef` et la position du groupe (`y = world.heightAt(x, z) + 0.05`).
- Orienter le groupe avec `headingTo` (ou le cap de déplacement) ; animer les membres seulement si le mouvement est non nul.
- À l’arrivée : `onSelectRef.current(index)`, `travelRef.current = null`.
- Proximité : `nearestPad` chaque frame ; si `distance < 2.4` et `index !== nearRef`, appeler `onSelectRef.current(index)` et mémoriser ; si `distance > 3`, remettre `nearRef` à `-1`.

- [ ] **Step 3: Implement the camera rig**

Composant `CameraRig` :

- Cible = `focusRef` si présent, sinon `playerRef` avec `y = heightAt + 1.6`.
- Position = `cameraPosition(target, yaw, pitch, distance)`.
- Si `reducedMotion`, copier directement ; sinon `lerp` avec `1 - Math.exp(-dt * 3.2)`.
- Écrire `cameraRef.current` pour la projection des labels.
- Exposer `recenter()`, `zoomIn()`, `zoomOut()` via un objet `cameraApiRef` passé à `WorldMap3D` : recentrer remet `yaw = playerRef.heading + Math.PI`, `pitch = 0.55`, `distance = 18`, `focusRef = null` ; zoom borne la distance `8..40`.

- [ ] **Step 4: Implement the input handlers**

Dans `WorldMap3D`, sur le conteneur de scène :

- `tabIndex={0}`, `aria-label="Carte du royaume. Utilise ZQSD ou les flèches pour marcher, glisse pour tourner la caméra."`.
- `keydown`/`keyup` : `KeyW/KeyZ/ArrowUp` → forward +1 ; `KeyS/ArrowDown` → forward -1 ; `KeyA/KeyQ/ArrowLeft` → strafe -1 ; `KeyD/ArrowRight` → strafe +1 ; `ShiftLeft/ShiftRight` → run. `preventDefault()` sur les flèches et Espace quand la carte a le focus. Réinitialiser les entrées sur `blur`.
- Pointeur : ignorer `pointerdown` si la cible est un bouton, un lien, le rail d’onglets, la fiche, les contrôles ou le joystick (`event.target.closest("button, a, .map-head, .map-course-rail, .map-lesson-card, .map-controls")`). Sinon, mémoriser `(x, y)` et capturer le pointeur ; `pointermove` met à jour `yaw` (`-dx * 0.005`) et `pitch` (`+dy * 0.004`, borné) ; `pointerup` calcule `isDragGesture(dx, dy)`. Si c’est un drag, positionner `suppressClickRef.current = true` ; les dalles 3D vérifient ce drapeau avant de lancer un voyage, puis le remettent à `false`. `wheel` ajuste la distance (`deltaY * 0.02`, borné) uniquement si la cible n’est pas une surimpression.
- Deux pointeurs tactiles : suivre la distance entre les deux pour le zoom.
- Toute entrée manuelle (`forward`, `strafe`, joystick non nul) annule `travelRef` et `focusRef`.
- Clic sur une dalle 3D : `travelRef = { index, x: pad.x, z: pad.z }` ; ne pas sélectionner immédiatement.
- Clic sur un label HTML : `onSelect(index)` puis `travelRef` vers la dalle.
- Focus sur un label HTML : `focusRef = { x: pad.x, z: pad.z }` ; le label devient visible grâce à la caméra.

- [ ] **Step 5: Reset on course change**

Dans la page, monter `WorldMap3D` avec `key={territory.id}`. Vérifier qu’un changement d’onglet remonte le composant : `playerRef`, `travelRef`, `focusRef` et la caméra repartent du spawn du nouveau parcours.

- [ ] **Step 6: Verify**

Run: `npm run lint`
Expected: aucune erreur.

Run: `npm run dev`, ouvrir `/app/map`.
Expected :
- ZQSD/WASD/flèches déplacent le pion relativement à la caméra.
- Glisser tourne la caméra, la molette zoome, le pion reste suivi.
- Cliquer une dalle fait marcher le pion puis sélectionne la leçon.
- S’approcher d’une dalle met à jour la fiche.
- Changer de parcours réinitialise pion et caméra.
- Glisser ne déclenche jamais de voyage.

---

### Task 5: Mini-carte, contrôles et accessibilité

**Files:**
- Create: `src/components/MapMinimap.tsx`
- Create: `src/components/MapControls.tsx`
- Modify: `src/components/WorldMap3D.tsx`
- Modify: `src/app/refoundation.css`

**Interfaces:**
- Consumes: `MapWorld`, `WorldNodeView`, `playerRef`, `cameraApiRef` (Tasks 1–4).
- Produces:
  ```ts
  export function MapMinimap(props: {
    world: MapWorld;
    playerRef: React.RefObject<{ x: number; z: number; heading: number }>;
    nodes: WorldNodeView[];
    selected: number;
  }): React.ReactElement;
  export function MapControls(props: {
    onRecenter: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onJoystick: (x: number, y: number) => void;
    helpOpen: boolean;
    onToggleHelp: () => void;
  }): React.ReactElement;
  ```

- [ ] **Step 1: Implement the minimap**

Canvas 2D de 148 × 148, `aria-hidden="true"`. Dessiner dans une boucle `requestAnimationFrame` : disque de l’île, chemin (60 échantillons), dalles colorées (`done` vert, `next` or, `open` sable, `locked` gris), pion (point + triangle de cap). Mettre le canvas à l’échelle `devicePixelRatio`. Suspendre la boucle quand `document.hidden` est vrai et l’annuler au démontage.

- [ ] **Step 2: Implement the controls**

- Bouton « Recentrer » (icône ↺, `aria-label="Recentrer la caméra sur le pion"`).
- Boutons zoom `+` / `−` avec `aria-label`.
- Bouton « ? » qui ouvre un panneau d’aide (`aria-expanded`, `aria-controls`).
- Aide : lister ZQSD/WASD/flèches, Maj, glisser, molette, clic dalle, Entrée/Espace, R ; et le tactile : joystick, glisser, pincer, toucher une dalle.
- Un rappel compact toujours visible sur desktop (`ZQSD marcher · glisser tourner · molette zoom`), masqué sous 720 px au profit du bouton « ? ».
- Joystick tactile : base de 112 px, poignée de 48 px, pointer events, valeurs `-1..1` ; `touch-action: none`. Visible uniquement si `matchMedia("(any-pointer: coarse)")` est vrai, via un état.
- Le conteneur de scène reçoit `touch-action: none` ; les surimpressions (rail, fiche, contrôles) gardent `touch-action: auto` pour ne pas bloquer leurs interactions.
- Bouton « Vue liste » : géré par la page (Task 6), pas ici.

- [ ] **Step 3: Wire the overlays**

Dans `WorldMap3D`, rendre `<MapMinimap />` en haut à droite et `<MapControls />` en bas. Relier `onRecenter`, `onZoomIn`, `onZoomOut` à `cameraApiRef`, et `onJoystick` à `inputRef.current.joyX/joyY`.

- [ ] **Step 4: Make off-screen labels accessible**

Dans `MapLabels`, chaque bouton garde `tabIndex={0}`. Si la projection est hors écran ou derrière la caméra : `opacity: 0`, `pointer-events: none`, mais **pas** `visibility: hidden` ni `display: none`. `onFocus` appelle le recentrage sur la dalle ; une fois la caméra arrivée, le bouton devient visible. `:focus-visible` doit rester visible même à `opacity: 0` (forcer `opacity: 1` sur `:focus-visible`).

- [ ] **Step 5: Add the CSS**

Ajouter `.map-minimap`, `.map-controls`, `.map-joystick`, `.map-help`, `.map-camera-buttons`, leurs états focus/hover, et les media queries :
- sous 720 px : mini-carte masquée, aide derrière le bouton « ? », joystick visible, boutons de caméra au-dessus de la fiche ;
- `@media (prefers-reduced-motion: reduce)` : transitions supprimées.

- [ ] **Step 6: Verify**

Run: `npm run lint`
Expected: aucune erreur.

Manuel :
- Tab jusqu’aux dalles hors champ : la caméra les rejoint, le bouton devient visible, le focus n’est pas perdu.
- Mini-carte : le pion bouge et le cap suit.
- Joystick (émulation tactile) : déplacement fluide.
- Aide : le panneau s’ouvre et se ferme au clavier.
- `prefers-reduced-motion` : pas de balancement ni de halo animé.

---

### Task 6: Page plein cadre, vue liste et repli

**Files:**
- Create: `src/components/MapLessonList.tsx`
- Modify: `src/app/app/map/page.tsx`
- Modify: `src/app/refoundation.css`
- Delete: `src/components/LevelMap3D.tsx`

**Interfaces:**
- Consumes: `MapLevel` de `GameProvider` ; `WorldMap3D` (Tasks 3–5).
- Produces:
  ```ts
  export function MapLessonList(props: {
    levels: MapLevel[];
    courseTitle: string;
    selected: number;
    onSelect: (index: number) => void;
  }): React.ReactElement;
  ```

- [ ] **Step 1: Implement the list view**

`MapLessonList` rend une `<ol className="map-list">`. Chaque `<li>` contient :
- le numéro et le titre ;
- l’état (`Terminée`, `À jouer`, `Verrouillée`) ;
- un bouton de sélection ;
- si `unlocked`, un `<Link href={`/app/level/${level.id}`}>` avec « Jouer » ou « Rejouer ».

Les lignes verrouillées sont `aria-disabled="true"` et ne proposent pas de lien.

- [ ] **Step 2: Rewrite the page**

`src/app/app/map/page.tsx` :

- Ne plus utiliser `AppShell` ; composer `GameHUD`, la scène et `GameNavigation` directement, comme `/app/page.tsx`.
- États : `course`, `picked`, `view: "map" | "list"`, `fallback`.
- `selected` : même logique qu’aujourd’hui (prochaine leçon, sinon première ouverte).
- Rendu :
  - `<main className="game-world game-map">`
  - `<GameHUD />`
  - `<div className="map-screen" id="contenu" tabIndex={-1}>`
    - `view === "map" && !fallback` → `<WorldMap3D key={territory.id} ... onFallback={() => setFallback(true)} />`
    - sinon → `<MapLessonList ... />`
    - en-tête `.map-head` : retour à la citadelle, titre du parcours, progression, bascule « Vue liste » / « Vue carte ».
    - rail d’onglets `.map-course-rail` : les 7 parcours, mêmes états que les onglets actuels.
    - fiche `.map-lesson-card` : leçon sélectionnée, bouton « Jouer cette leçon » ou « Rejouer », message verrouillé.
  - `<GameNavigation current="map" />`
- Si `fallback`, afficher un message `La carte 3D n’est pas disponible. La vue liste reste jouable.` et forcer `view = "list"`.
- Conserver les états `error` et `!territories.length` existants.
- La fiche garde `aria-live="polite"` ; en vue liste, elle est masquée et la bascule est désactivée si `fallback` est vrai.

- [ ] **Step 3: Refactor the CSS**

Dans `src/app/refoundation.css` :

- Remplacer le bloc `.levelmap*` (lignes ~541–594) par les classes `.game-map`, `.map-screen`, `.map-stage`, `.map-head`, `.map-course-rail`, `.map-course`, `.map-lesson-card`, `.map-list`, `.map-return`, `.map-view-toggle`.
- `.game-map` : `height: 100svh; overflow: hidden;`.
- `.map-screen` : `position: relative; flex: 1; min-height: 0; overflow: hidden;`.
- `.map-head` : surimpression en haut à gauche, fond `rgb(16 30 26 / 76%)`, bordure brass, `backdrop-filter: blur(6px)`, `pointer-events` activés seulement sur les boutons.
- `.map-course-rail` : défilement horizontal, sous l’en-tête.
- `.map-lesson-card` : bas droite desktop, panneau bas mobile (`left/right: 10px; bottom: 10px`).
- `.map-list` : grille scrollable dans la scène, lignes ≥ 56 px.
- Mobile : en-tête compact, rail scrollable, carte plein écran, fiche repliable, mini-carte masquée, joystick visible, marges avec `env(safe-area-inset-*)`.
- `prefers-reduced-motion` : supprimer les transitions.
- Supprimer les sélecteurs `.levelmap-*` devenus inutiles.

- [ ] **Step 4: Delete the old component**

Supprimer `src/components/LevelMap3D.tsx` et vérifier qu’aucun import ne reste :

Run: `rg -n "LevelMap3D" src`
Expected: aucune sortie.

- [ ] **Step 5: Verify**

Run: `npm run lint`
Expected: aucune erreur.

Run: `npm run build`
Expected: build réussi.

Manuel :
- Desktop : la carte occupe la hauteur entre HUD et nav, pas de scroll vertical.
- Les 7 onglets changent de parcours et réinitialisent la carte.
- La fiche affiche la bonne leçon, le lien « Jouer » fonctionne.
- La vue liste liste toutes les leçons, les verrouillées sont inertes.
- Le retour à la citadelle fonctionne.

---

### Task 7: Performance, intégration et vérification finale

**Files:**
- Modify: `src/components/WorldMap3D.tsx`
- Modify: `src/app/refoundation.css`
- Test: `src/lib/map-world.test.ts`, `src/lib/map-motion.test.ts` (si des cas manquent)

**Interfaces:**
- Consumes: tout ce qui précède.
- Produces: aucun export nouveau.

- [ ] **Step 1: Tighten performance**

- Vérifier que les arbres, rochers et touffes sont bien instanciés (pas de centaines de meshes).
- Vérifier `dpr={[1, 1.6]}` et `frameloop="never"` hors écran/onglet caché.
- Réduire la densité de décor sous 720 px (`matchMedia("(max-width: 720px)")`) : par exemple 40 arbres, 12 rochers, 70 touffes.
- Vérifier qu’aucune allocation de `Vector3` n’a lieu dans `useFrame` (réutiliser des refs).
- Vérifier que les géométries et matrices sont mémoïsées (`useMemo`, `useLayoutEffect`).

- [ ] **Step 2: Run the full checks**

Run: `npm test`
Expected: PASS, tous les tests.

Run: `npm run lint`
Expected: aucune erreur.

Run: `npm run build`
Expected: build réussi.

- [ ] **Step 3: Manual acceptance matrix**

Desktop (Chrome/Edge) :
- ZQSD/WASD/flèches, Maj, glisser, molette, clic dalle, Entrée/Espace, R.
- Tab sur toutes les dalles, y compris hors champ.
- Changement de parcours en pleine auto-marche.
- Dalle verrouillée : fiche verrouillée, pas de lien.

Mobile (émulation tactile) :
- Joystick, glisser, pincer, toucher une dalle.
- Fiche basse, aide « ? », mini-carte masquée.
- Pas de scroll de page parasite.

Accessibilité :
- `prefers-reduced-motion: reduce` : pas de balancement, halo statique, caméra sans lissage.
- WebGL désactivé (DevTools → Rendering → désactiver WebGL) : message clair et vue liste jouable.
- Lecteur d’écran : libellés des dalles, fiche `aria-live`, aide accessible.

- [ ] **Step 4: Clean up**

- Vérifier `rg -n "levelmap|LevelMap3D" src` : aucune référence morte.
- Vérifier qu’aucun fichier de test ou composant temporaire ne reste.
- Vérifier que la console du navigateur ne montre ni erreur ni avertissement React Three Fiber répété.

- [ ] **Step 5: Final verification**

Run: `npm test && npm run lint && npm run build`
Expected: les trois commandes passent sans erreur.

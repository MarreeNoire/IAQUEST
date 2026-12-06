# PromptQuest — atlas vivant

## Intent

Refondre la landing SaaS et l’espace de jeu pour que PromptQuest se lise comme un jeu d’apprentissage à explorer. L’identité garde l’idée d’un royaume stratégique déjà posée, avec une exécution plus immersive, plus nette et cohérente entre la présentation, la carte et les missions.

La landing doit expliquer le produit avant l’entrée dans le jeu. Le scroll guide le visiteur à travers le royaume et ses sept domaines. Dans l’application, la carte sert à choisir une mission et suivre sa progression sans cacher les objectifs pédagogiques.

## Ce qui existe

- `src/app/page.tsx` présente le SaaS avec une carte SVG statique, les sept domaines, l’arène, le classement, les tarifs et la FAQ.
- `/app` présente une carte SVG dans une grille de trois colonnes, avec journal de quêtes et inspecteur de région.
- `/app/map`, `/app/level/[id]`, `/app/arena` et `/app/profile` ont déjà leurs flux fonctionnels.
- Les données, les routes API, les sessions invitées et la progression sont gérées côté serveur avec Prisma. Elles restent hors du périmètre de cette refonte.
- Les polices Archivo, Atkinson Hyperlegible et IBM Plex Mono sont déjà locales au projet.

## Direction artistique

**Nom interne : Cartographie vivante.** Un atlas tactique du savoir, éclairé par une lumière de fin d’après-midi. Une carte isométrique avec vraie géométrie 3D et caméra, rivières, routes et sept bâtiments distincts. Les pages combinent larges paysages, papier de carte, encre sombre et détails de laiton ; les panneaux restent sobres pour que les objectifs de mission soient faciles à lire.

Palette de travail : encre verte profonde `#1D2927`, pin `#243D36`, papier calcaire `#EDE5D2`, papier clair `#F6F0E2`, laiton `#C59B55`, terre cuite `#9F5941`, et ardoise d’eau `#78979A`. Titres en Archivo, texte en Atkinson Hyperlegible, données en IBM Plex Mono. Pas de chiffres, logos, tarifs, avis clients ni promesses ajoutés sans source.

## Parcours visuel

```text
Landing : promesse → royaume qui se dévoile → sept domaines → exemple d’une mission → arène → tarifs et FAQ → entrée dans le jeu
Jeu     : carte et prochaine quête → campagne → leçon et exercice → comparaison du corrigé → progression du profil
```

- La landing conserve ses contenus et ancres utiles, avec une scène isométrique épinglée pendant un récit en chapitres. Le scroll déplace le cadrage et met en évidence les régions concernées.
- `/app` réutilise la même scène en vue libre et expose la prochaine quête, le domaine choisi et les liens de progression.
- `/app/map` rend les sept domaines explorables et leurs leçons accessibles.
- Le HUD, la navigation, les missions, l’arène et le profil partagent les mêmes matériaux, typographies, niveaux de contraste et états d’interaction.

## Approches examinées

1. **Garder l’interface actuelle et ajouter quelques animations CSS.** Peu de changements, mais la hiérarchie et les écrans resteraient ceux qui ne convainquent pas l’utilisatrice.
2. **Ajouter un moteur WebGL avec une dépendance dédiée.** Donne une caméra 3D et des outils de production établis, avec un poids et un coût de chargement supplémentaires.
3. **Construire une scène WebGL procédurale avec l’API native et la piloter au scroll.** Retenue. Elle répond à la demande de géométrie et caméra 3D, se réutilise dans landing et jeu et évite d’ajouter un moteur ou des assets externes. Une vue fixe reste visible lorsque le mouvement est réduit ; une carte statique HTML/SVG sert de fallback quand WebGL échoue.

## Décision issue de la revue

La 3D doit être une vraie scène géométrique et une caméra, pas une illusion de profondeur en Canvas 2D. L’utilisatrice avait déjà demandé une modélisation 3D et nous a délégué la direction ; la scène WebGL native répond à cette demande sans dépendance externe.

## Comportement et accessibilité

- Le scroll reste natif : aucun blocage de molette ou navigation forcée.
- Le récit garde ses titres et textes dans le DOM. La scène WebGL est décorative et possède une alternative textuelle et des liens HTML équivalents.
- Un chapitre actif suit le scroll ; les boutons clavier et tactiles donnent accès aux régions sur `/app`.
- `prefers-reduced-motion` affiche une scène stable et supprime le scrub automatique.
- WebGL limite sa densité de pixels, suspend le rendu hors écran et s’adapte aux petits écrans ; un fallback 2D reste disponible.
- Cibles tactiles d’au moins 44 px, focus visible, contrastes AA, états loading/erreur/contenu conservés.

## Portée et limites

- Refaire la présentation visuelle de la landing et des pages `/app`, `/app/map`, `/app/level/[id]`, `/app/arena` et `/app/profile`.
- Préserver les endpoints, les règles de progression, les données de cours, la correction, les sessions et les flux de duel.
- N’ajouter aucun moteur 3D tiers, service ou dépendance externe. L’API WebGL native est autorisée.
- Ne pas remplacer le contenu par des métriques, clients, prix ou résultats inventés.
- Ne pas reproduire les illustrations ou ressources de Goodgame Empire ; garder seulement le repère du jeu de stratégie et de son royaume évolutif.

## Fichiers prévus

Créer : `src/components/RealmScene3D.tsx`, `src/components/ScrollAtlasStory.tsx`, `src/app/refoundation.css`.

Modifier : `src/app/page.tsx`, `src/app/app/page.tsx`, `src/app/app/map/page.tsx`, `src/app/app/arena/page.tsx`, `src/app/app/profile/page.tsx`, `src/components/AppShell.tsx`, `src/components/GameHUD.tsx`, `src/components/GameNavigation.tsx`, `src/components/MissionChallenge.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/landing.css`, `src/app/app.css`, `src/app/ui-ux.css`.

Supprimer : aucun fichier ni route.

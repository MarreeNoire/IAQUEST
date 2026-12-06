# IAMODE — carte du royaume explorable

## Intention

La carte de `/app/map` doit devenir un lieu que l’on parcourt, pas un menu de
leçons déguisé en diorama. Le joueur incarne un pion sur l’île du royaume, le
déplace librement, oriente la caméra et rejoint les dalles de leçon à pied. La
sélection d’une leçon reste immédiatement lisible et le lancement d’une leçon
reste à un clic.

Le pourquoi : la carte actuelle est immersive en apparence seulement. Le chemin
est un couloir fixe, la caméra saute d’une dalle à l’autre, la souris ne fait
qu’un parallaxe et le joueur ne peut jamais explorer. On veut retrouver la
sensation d’un royaume de stratégie que l’on arpente.

## Ce qui existe aujourd’hui

- `/app/map` affiche les 7 parcours dans des onglets, puis une scène
  `LevelMap3D` (React Three Fiber) par parcours.
- La scène contient un chemin unique en courbe, 10 à 14 dalles, un château, un
  lac, des arbres et des rochers. La caméra suit la dalle sélectionnée ; les
  dalles sont cliquées via des boutons HTML superposés.
- Les données viennent de `/api/map` : chaque parcours expose ses leçons avec
  `unlocked`, `completed`, `order`. La progression, les routes et les sessions
  ne changent pas.
- `RealmScene3D` sert déjà de carte sur `/app` ; elle reste hors périmètre.
- `three`, `@react-three/fiber` et `@react-three/drei` sont déjà installés.
  Aucun asset 3D externe n’est utilisé.

## Objectifs

- Un pion visible, déplaçable au clavier (ZQSD/WASD/flèches) et au joystick
  tactile, avec une caméra libre (pivoter, zoomer) qui suit le pion.
- Une île réellement ouverte : relief doux, chemin sinueux, décor varié,
  limites douces, château au bout du parcours.
- Cliquer une dalle fait marcher le pion jusqu’à elle ; arriver près d’une
  dalle la sélectionne et met à jour la fiche de leçon.
- Garder la lecture immédiate : prochaine leçon, leçon terminée, leçon
  verrouillée, et le bouton pour jouer.
- Fonctionner au clavier, au tactile, avec `prefers-reduced-motion`, et sans
  WebGL (repli en liste).
- Rester fluide sur mobile et ne pas alourdir le chargement.

## Non-objectifs

- Pas de combat, d’inventaire, de quête secondaire ni de simulation.
- Pas de collisions avec les arbres ou rochers : le décor ne doit jamais
  coincer le joueur.
- Pas de nouveau service, asset externe, moteur 3D ou dépendance.
- Pas de refonte des données, de la progression, des routes API ou des duels.
- Pas de refonte de `RealmScene3D` ni de la page `/app`.
- Pas de son, de météo dynamique ou de cycle jour/nuit dans cette passe.

## Anti-objectifs

- Une caméra qui reprend la main ou saute toute seule pendant que le joueur
  se déplace.
- Un pion qui glisse sur un sol plat sans relief : on retombe dans le diorama.
- Un mini-jeu de marche lent où rejoindre une leçon devient une corvée.
- Cacher la fiche de leçon ou le bouton « Jouer » derrière l’exploration.
- Casser le clavier, le tactile, le reduced-motion ou le repli sans WebGL.

## Approches examinées

1. **Ajouter un pion et des contrôles à la scène actuelle.** Le moins de
   travail, mais le chemin reste un couloir étroit, le sol est plat et la
   caméra est déjà câblée sur la sélection. On ne livre pas « parcourir la
   carte à sa guise ».
2. **Reconstruire une île ouverte avec pion, caméra libre, relief, décor
   instancié et mini-carte.** Retenue. C’est la seule option qui donne un
   vrai terrain de jeu, tout en réutilisant la pile three/fiber déjà présente
   et sans toucher aux données.
3. **Passer à une carte isométrique 2D avec pan/zoom et jeton.** Plus légère,
   mais elle régresse par rapport à la 3D déjà livrée et perd l’immersion
   recherchée.

Décision : l’option 2. La scène 3D est refaite, la page et les données sont
conservées.

## Décisions prises

- **Refonte de la scène, pas de la page.** `/app/map` garde ses onglets de
  parcours, sa fiche de leçon et ses liens ; `LevelMap3D` est remplacé par un
  nouveau monde explorable.
- **Une carte par parcours.** Les 7 onglets restent la structure. Changer de
  parcours réapparaît le pion sur la prochaine leçon ou la première ouverte.
- **Même relief, ambiance par parcours.** Tous les parcours partagent la même
  île et le même tracé, mais chaque parcours dérive une graine de décor, une
  palette d’accent et un landmark distincts de son identifiant. Changer
  d’onglet dépaysera sans demander sept mondes à concevoir.
- **Pion à pied, pas de monture.** Un explorateur low-poly procédural, avec
  démarche, orientation vers le mouvement et ombre portée simple.
- **Déplacement libre sur toute l’île, décor non bloquant.** Les arbres et
  rochers se traversent ; seule la limite de l’île arrête le pion.
- **Auto-marche en ligne droite** vers la dalle cliquée, annulable par une
  commande manuelle. On ne force pas le suivi du chemin.
- **Caméra tierce personne** : orbite autour du pion, zoom, suivi lissé,
  bouton « recentrer ». Pas de caméra à la première personne.
- **Mini-carte d’orientation** en surimpression (chemin, dalles, pion),
  purement informative.
- **Vue liste** accessible, aussi utilisée comme repli si WebGL échoue.
- **Pas de nouvelle dépendance** : three/fiber existants, contrôles écrits à
  la main pour ne pas entrer en conflit avec le déplacement du pion.
- **La carte est la page.** `/app/map` n’utilise plus la colonne
  `AppShell` standard : elle compose directement `GameHUD` et
  `GameNavigation`, et la scène occupe toute la hauteur entre les deux. Le
  titre, l’intro, les onglets de parcours et le retour à la citadelle
  deviennent des surimpressions compactes. Aucun défilement vertical sur
  desktop.
- **Clavier complet dans la 3D.** Tous les boutons de dalle restent dans le
  DOM et tabulables, même hors champ. Recevoir le focus sur un bouton recentre
  doucement la caméra sur sa dalle. La vue liste reste un confort et le repli
  WebGL, pas la seule voie clavier.
- **Pile mobile.** Sous 720 px : mini-carte masquée, aide derrière un bouton
  « ? », joystick en bas à gauche, « recentrer » en bas à droite au-dessus de
  la fiche, fiche de leçon en panneau bas repliable. Les marges respectent les
  encoches (`env(safe-area-inset-*)`).

## Le monde

- Île circulaire de rayon utile ~46 unités, bord en pente douce, eau autour.
- Relief déterministe et doux (`heightAt(x, z)`), sans bruit aléatoire à
  l’exécution : la même île à chaque chargement.
- Une fabrique `createWorld(courseSlug, lessonCount)` dérive de l’identifiant
  du parcours la graine du décor, la palette d’accent et le landmark, tout en
  gardant le même relief et le même tracé.
- Chemin en courbe de Catmull-Rom qui traverse l’île du sud au château au
  nord, plaqué sur le relief, avec bordures plus sombres.
- Dalles réparties le long du chemin, posées sur le terrain, avec numéro,
  cadenas ou coche, halo doré pour la prochaine étape.
- Décor : arbres, rochers, touffes d’herbe, petit lac, ruines et château.
  Les arbres et rochers sont instanciés et évités sur le chemin. Leur
  répartition, la palette d’accent et le landmark varient par parcours.
- Couleurs et lumière de fin d’après-midi, brouillard léger, ciel uni.
  Aucune texture externe : couleurs de sommets et matériaux plats.

## Le pion et les commandes

Desktop :

- ZQSD / WASD / flèches : marcher, relative à la caméra.
- Maj : courir.
- Glisser : pivoter la caméra.
- Molette : zoomer.
- Clic sur une dalle : y aller à pied, puis la sélectionner.
- Entrée ou Espace près d’une dalle : la sélectionner.
- R : recentrer la caméra derrière le pion.

Mobile :

- Joystick virtuel en bas à gauche.
- Glisser ailleurs : pivoter.
- Pincer : zoomer.
- Toucher une dalle : y aller.
- Bouton « recentrer » toujours visible.

Règles :

- Le clavier n’agit que quand la carte a le focus ; les flèches et Espace sont
  alors neutralisés pour ne pas faire défiler la page.
- Une commande manuelle annule l’auto-marche.
- La caméra suit le pion en douceur ; elle ne change jamais de cible toute
  seule.
- Arriver à moins de ~2,2 unités d’une dalle la sélectionne, sans téléporter
  la caméra.

## La page

- La carte occupe la hauteur disponible, plein cadre, avec les onglets de
  parcours au-dessus.
- Surimpressions : titre du parcours et progression en haut à gauche,
  mini-carte en haut à droite, aide des commandes en bas à gauche, fiche de
  leçon en bas à droite.
- Sur mobile, la fiche devient un panneau bas compact, la mini-carte
  s’efface, le joystick prend le coin bas gauche.
- Une bascule « Vue liste » remplace la scène par une liste de leçons
  cliquables (mêmes états, mêmes liens) et sert de repli WebGL.
- Les états `loading`, `error`, `locked` et `completed` existants sont
  conservés.

## Accessibilité

- Les boutons HTML des dalles restent la commande accessible : cible ≥ 44 px,
  `aria-label`, `aria-pressed`, focus visible, contraste AA.
- Consignes de commandes disponibles en texte (aide visible + texte lecteur
  d’écran), pas seulement en infobulle.
- La fiche de leçon reste `aria-live="polite"`.
- `prefers-reduced-motion` : pas de balancement de marche, pas de halo animé,
  caméra sans lissage, auto-marche conservée mais sans effets.
- Sans WebGL : message clair et vue liste immédiatement utilisable.
- Le déplacement n’est pas requis pour jouer une leçon : la vue liste et les
  boutons de dalle suffisent.

## Performance

- `dpr` plafonné (~1,6), géométries et positions mémoïsées, vecteurs réutilisés
  dans la boucle de rendu, aucune allocation par frame.
- Arbres et rochers en `instancedMesh`, ombres temps réel désactivées au
  profit d’ombres portées simples.
- Rendu suspendu quand l’onglet est caché ou la carte hors écran.
- Segment de terrain et densité de décor réduits sur petit écran.
- Budget visé : scène sous ~60 k triangles et quelques dizaines d’appels de
  rendu.

## Fichiers prévus

Créer :

- `src/lib/map-world.ts` — hauteur du terrain, courbe du chemin, positions des
  dalles, limite de l’île, plus proche dalle, fabrique `createWorld` par
  parcours, logique pure et testable.
- `src/lib/map-world.test.ts` — déterminisme, continuité de hauteur, dalles
  sur la terre ferme, limite, sélection.
- `src/components/WorldMap3D.tsx` — scène, terrain, décor, dalles, pion,
  caméra, entrées clavier/pointeur/tactile.
- `src/components/MapMinimap.tsx` — mini-carte d’orientation.
- `src/components/MapControls.tsx` — joystick tactile, aide, boutons de caméra.

Modifier :

- `src/app/app/map/page.tsx` — plein cadre, surimpressions, vue liste, repli.
- `src/app/refoundation.css` — styles de la nouvelle carte et du mobile.

Supprimer :

- `src/components/LevelMap3D.tsx` une fois le remplacement branché.

## Vérification

- `npm test` : nouveaux tests de `map-world`.
- `npm run lint`, `npm run build`.
- Manuel desktop : clavier, glisser, molette, clic dalle, recentrer, changement
  de parcours (décor, palette et landmark changent), dalle verrouillée, lien
  « Jouer ».
- Manuel mobile (émulation tactile) : joystick, pivot, pincement, fiche basse.
- `prefers-reduced-motion` et WebGL désactivé : parcours jouable sans 3D.
- La progression et les routes `/api/map`, `/app/level/[id]` restent intactes.

## Ce qui reste au constructeur

- Forme exacte du pion, du château, des ruines et du décor.
- Réglages fins de vitesse, distances de caméra, seuils de sélection.
- Découpage interne des composants et nom des helpers.
- Choix exact des couleurs dans la palette existante.
- Détail du repli sans WebGL (liste simple ou liste mise en carte).

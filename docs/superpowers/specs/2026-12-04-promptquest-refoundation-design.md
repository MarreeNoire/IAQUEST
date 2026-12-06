# PromptQuest — refondation produit et technique

## Intention

PromptQuest est un SaaS francophone qui enseigne l’usage de l’IA par la pratique. La page publique explique le produit avant d’ouvrir le jeu. Dans le jeu, le joueur parcourt un royaume, accomplit des missions de cinq minutes, améliore ses consignes, gagne des points et peut comparer ses résultats dans l’arène.

La direction de Goodgame Empire remplace les directions graphiques précédentes que la propriétaire a rejetées. Elle inspire la carte, la citadelle, le tableau de ressources et le rythme du HUD. Les illustrations, noms et interfaces restent originaux ; les éléments du jeu cité ne sont pas repris.

## Ce que le projet contient aujourd’hui

- Une landing à `/` et cinq vues sous `/app`, dont la carte, les niveaux, l’arène et le profil.
- Des données de partie dans `src/config/demo.ts` et une fonction de score locale.
- Un schéma Prisma PostgreSQL, mais aucun client généré, adaptateur, migration, graine ou route serveur.
- Les pages de jeu ne conservent pas les essais ni la progression.

Le dernier build de production passe après avoir corrigé le type de l’état du champ de prompt. Le précédent essai a échoué avant la compilation quand l’environnement sandboxé ne pouvait pas joindre Google Fonts.

## Approches considérées

1. **Polir les écrans en gardant les données locales.** Rapide, mais ne répond pas à la demande actuelle de refondation du backend ; rejetée.
2. **Adopter un BaaS complet avec comptes et fonctions gérées.** Réduit le code serveur, mais impose un fournisseur, ses identifiants et des choix de compte qui ne figurent pas dans le brief ; écartée pour cette passe.
3. **Garder Next.js, ajouter Prisma et PostgreSQL, puis relier le jeu à des routes serveur.** Réutilise le schéma existant, garde un seul dépôt et permet de déployer un vrai service une fois `DATABASE_URL` configuré ; retenue.

## Décisions

- Le parcours public est rendu à `/`. Le bouton principal ouvre directement le niveau 1 ; le joueur peut aussi entrer dans la citadelle à `/app`.
- Les pages de jeu restent en français, au tutoiement, mobile first, avec une carte de royaume dessinée en SVG et des interactions clavier.
- Le frontend ne calcule pas les récompenses. Les routes serveur valident les entrées, calculent les scores, puis mettent à jour la progression dans PostgreSQL.
- Prisma ORM 7 stable est retenu avec l’adaptateur PostgreSQL ; Prisma 8 est encore en release candidate dans la documentation consultée.
- Le joueur reçoit un profil invité lié à un cookie signé, HTTP-only, SameSite=Lax et sécurisé en production. Aucun nom civil, courriel ou mot de passe n’est requis. Ce profil persiste sur le même navigateur ; ce n’est pas un système de compte multi-appareil.
- Le socle Next.js est mis à niveau vers la branche corrigée 16.x et ses APIs asynchrones, car l’audit npm du Next 14 présent signale une vulnérabilité critique et les correctifs imposent une migration majeure.
- Le barème local reste déterministe et transparent. Aucun appel à un modèle externe n’est ajouté sans fournisseur ni clé ; les exemples de réponse et de score restent explicitement étiquetés.
- Les territoires et missions sont des données semées en base. Les tentatives, points, séries, badges et duels se basent sur ces enregistrements.
- Les prix et le paiement restent une présentation d’offre, pas une transaction. L’authentification complète et la facturation sont hors périmètre.

## Architecture visée

### Frontend

- **Landing SaaS** : proposition concrète, exemple interactif, carte de progression, arène, explication d’un prompt, classement d’exemple, tarifs indicatifs et FAQ honnête.
- **Jeu** : HUD de ressources et rang, citadelle/carte interactive, journal de quêtes, inspection du territoire, exercice de niveau, arène et profil.
- **Design** : palette forêt, pierre, parchemin et laiton ; illustrations SVG originales ; panneaux inspirés d’un jeu de stratégie ; hiérarchie et espacements cohérents ; états focus, chargement, vide, verrouillé, erreur et réussite.
- **Technologie** : Next.js 16 App Router, React 19.2, TypeScript, CSS local et interactions React. Pas de bibliothèque d’animation supplémentaire nécessaire.

### Backend

- **Base** : PostgreSQL et Prisma ORM 7, avec migrations rejouables et seed idempotent.
- **Modèles** : Profile, Territory, Level, LevelProgress, Attempt, Badge, UserBadge, Duel et DuelEntry. Les contraintes empêchent les doublons de progression et d’entrée au duel.
- **Services** : session invitée, accès aux niveaux, score, récompenses, série quotidienne, badges et cycle de vie des duels.
- **Routes** : création/récupération de session, lecture de carte et profil, dépôt d’une tentative, création/lecture/jonction d’un duel, classement hebdomadaire.
- **Sécurité** : validation des corps et paramètres avec Zod, cookies signés côté serveur, vérification des niveaux verrouillés et des limites de tentatives côté serveur, aucun secret dans le bundle navigateur.
- **IA** : contrat de service remplaçable, barème local par défaut, pas de fausse promesse d’appel à un LLM.

## Hors périmètre et anti-objectifs

- Pas de copie des illustrations, logos, sons ou écrans de Goodgame Empire.
- Pas de faux avis, faux joueurs présentés comme réels, ni de statistiques de lancement inventées.
- Pas de compte avec courriel/mot de passe, OAuth, paiement, abonnement réel, modération sociale ou clé de fournisseur IA sans choix et secrets disponibles.
- Pas de classement public alimenté par des données de démonstration après initialisation du vrai service.

## Critères de livraison

- `/` présente le produit, puis mène au royaume à `/app`; les missions seedées s’ouvrent avec leur identifiant à `/app/level/[id]`.
- La même session invitée retrouve son profil et sa progression depuis le même navigateur.
- Une tentative valide est évaluée côté serveur et persistée ; une entrée invalide ou un niveau verrouillé ne modifie pas les points.
- Un duel peut être créé, rejoint une seule fois par joueur et comparé après deux soumissions.
- Le classement et le profil reflètent les données PostgreSQL, avec états distincts quand il n’y a pas encore de joueur.
- `prisma validate`, `prisma generate` et `npm run build` passent ; les migrations et le seed s’appliquent à une base de développement configurée.
- Les pages restent lisibles au clavier et à 375 px, respectent la réduction des animations et ne présentent pas de données de démonstration comme réelles.

## Dépendance externe restante

La création et l’application d’une migration réelle demandent une base PostgreSQL accessible via `DATABASE_URL`. Aucun accès à une base n’est présent dans cet espace ; le schéma, la migration, le seed et les scripts sont préparés sans inventer d’identifiants.

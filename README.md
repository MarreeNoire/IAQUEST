# PromptQuest

PromptQuest est un jeu d’apprentissage en français pour s’entraîner à écrire de meilleures consignes pour l’IA. La landing publique est à `/` ; le royaume jouable se trouve à `/app`.

Le parcours comprend sept cours et 89 leçons : travailler avec un assistant IA, programmer avec un agent de code, construire une méthode de collaboration humain–IA, comprendre les modèles génératifs, déléguer et superviser des tâches numériques, relier une IA à ses outils avec MCP, et créer un service avec une API de modèle. Chaque leçon contient une explication, un exemple, un exercice de rédaction de consigne et un corrigé indicatif. Les XP évaluent la structure de la consigne, pas la justesse scientifique de la réponse générée.

## Contenu : Supabase est la source, PostgreSQL est le miroir

Le contenu éditorial vit dans Supabase (`learning_paths` et `missions`). L’application ne lit jamais Supabase au moment d’une requête : un script recopie le contenu publié dans PostgreSQL, et toute la partie jouable lit cette copie.

- `npm run curriculum:sync` lit Supabase, met à jour le miroir PostgreSQL et régénère `src/content/curriculum-index.json` (utilisé par la landing et les tests).
- Une leçon ou un parcours dépublié est **archivé**, jamais supprimé : la progression et les tentatives sont conservées, et le contenu disparaît simplement de la carte.
- Les leçons sont identifiées par leur identifiant de mission Supabase (`sourceId`), pas par leur position. Réordonner un parcours ne déplace donc pas la progression d’un joueur sur une autre leçon.
- Modifier un cours se fait dans Supabase, puis avec `npm run curriculum:sync`. Ne modifie jamais le contenu directement en base.
- Les fichiers `supabase/migrations` sont l’historique de publication initiale ; ils ne servent pas à éditer un cours au quotidien.

`.env.local` doit contenir les identifiants de lecture Supabase :

```dotenv
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_PUBLISHABLE_KEY="your-supabase-publishable-key"
```

## Démarrage local

Prérequis : Node.js 24 (`.nvmrc`). Pour un démarrage sans installer PostgreSQL, le projet fournit une base locale persistante PGlite, compatible avec son URL PostgreSQL.

```powershell
npm install
npm run db:local:prepare
npm run db:local:start
```

Laisse le serveur de base tourner dans ce terminal. Dans un second terminal, initialise les tables, les badges et le contenu :

```powershell
npm run db:generate
npm run db:local:migrate
npm run db:seed
npm run curriculum:sync
npm run dev
```

`npm run db:setup:local` enchaîne la migration, le seed et la synchronisation. La base et une clé de session aléatoire sont créées dans `.data/` et `.env`, ignorés par Git. Le serveur écoute uniquement sur `127.0.0.1:5432` ; les données restent sur la machine. Ouvre `http://localhost:3000`. Une instance PostgreSQL standard peut aussi être utilisée en configurant `DATABASE_URL`, puis avec `npm run db:migrate` à la place de `db:local:migrate`.

Le seed n’installe que les badges. Sans `curriculum:sync`, la carte est vide.

## Fonctionnalités serveur

- Une session invitée avec cookie HTTP-only signé ; aucun nom ou courriel n’est demandé.
- Des missions, tentatives, XP, progression et badges conservés dans PostgreSQL.
- Cinq tentatives par jour, tous parcours confondus. La progression se débloque en terminant la mission précédente.
- Des salles de duel à code, avec au plus deux participants et expiration après une heure.
- Un classement établi à partir des XP conservés.
- Une correction heuristique exécutée sur le serveur (contexte, ton, format, contraintes). Elle n’appelle pas de modèle d’IA.

La landing reste accessible quand la base est absente. Les fonctions de jeu affichent alors un état d’indisponibilité au lieu de simuler une sauvegarde.

## Commandes utiles

- `npm run curriculum:sync` : importer le contenu publié depuis Supabase et régénérer l’index local.
- `npm run db:setup:local` : migrer, installer les badges et synchroniser le contenu.
- `npm run db:validate` : valider le schéma Prisma.
- `npm run db:studio` : explorer une base configurée.
- `npm run lint` : analyser le code.
- `npm test` : exécuter les tests (correcteur, validation, carte, index du curriculum).

## À configurer avant lancement public

La base PostgreSQL et les secrets d’environnement sont propres à chaque installation. Les appels à un fournisseur d’IA, l’authentification par compte, les paiements, les pages juridiques et les courriels ne sont pas branchés. Les prix affichés dans la présentation ne déclenchent aucun achat.

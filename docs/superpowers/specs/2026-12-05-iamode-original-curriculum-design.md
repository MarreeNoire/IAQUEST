# Cours originaux IAMODE — conception

## Intent

Faire de PromptQuest un lieu où l’on apprend réellement dans l’application. Remplacer les 7 parcours actuellement présentés comme des cours Claude Academy par 7 parcours IAMODE autonomes, en français, couvrant les mêmes grands domaines sans reprendre les textes ni les leçons d’Anthropic. Garder une progression d’environ 89 étapes, avec pour chaque étape un objectif, une explication pédagogique, un exemple, un exercice praticable et une correction argumentée.

## Public et résultat attendu

L’apprenant doit pouvoir choisir un parcours sur la carte, suivre sa leçon dans PromptQuest, produire une réponse à l’exercice, recevoir un retour, consulter une correction et débloquer l’étape suivante en progressant dans le jeu.

## Portée

- Remplacer les 7 parcours affichés et leurs 89 étapes par des parcours IAMODE originaux sur les assistants IA, les agents de code, la collaboration humain-IA, les modèles génératifs, les agents de travail, MCP et les applications utilisant des modèles.
- Rédiger en français des contenus, exemples, exercices et corrections propres à IAMODE.
- Retirer les liens Claude Academy du modèle de données actif, de l’interface et du schéma de base de données.
- Utiliser les exercices comme soumissions de leçon dans le système d’évaluation existant. Ouvrir l’étape suivante à partir du seuil d’évaluation actuel.
- Conserver les identifiants et l’ordre des étapes autant que possible afin de préserver les progressions des apprenants.
- Mettre à jour les données Prisma, la migration Supabase, le seed et la page de provenance.

## Hors portée

- Héberger, recopier, traduire ou paraphraser le texte des cours Claude Academy.
- Reproduire leurs quiz, leurs supports ou leur enchaînement détaillé de leçons.
- Ajouter les 22 parcours du catalogue Claude Academy qui ne sont pas actuellement intégrés à PromptQuest.
- Changer le style général de la landing page ou de la carte 3D.

## Approches considérées

1. Garder les liens et la progression externe. Cette option ne répond pas à la demande de cours autonomes dans IAMODE.
2. Remplacer les liens par les textes d’Anthropic. Cette option n’est pas disponible : la FAQ Claude Academy indique qu’Anthropic ne propose pas de licence d’hébergement interne.
3. Écrire des cours IAMODE originaux sur les mêmes grands domaines, avec explications, exemples et exercices dans l’application. C’est l’approche retenue par l’utilisateur. Elle conserve l’apprentissage intégré tout en produisant un contenu distinct.

## Contraintes

- Aucun lien `academy.claude.com` ne doit rester dans l’interface ou les données actives.
- Chaque leçon publiée comporte les cinq champs pédagogiques : objectif, explication, exemple, exercice et correction.
- Les intitulés des cours et des leçons sont rédigés pour IAMODE.
- Les soumissions restent sous le plafond actuel de 1 200 caractères.
- Le runtime actuel utilise Prisma/PostgreSQL ; le catalogue Supabase est une source miroir et doit rester cohérent.
- Les anciens identifiants de niveaux restent stables quand leur ordre ne change pas.

## Architecture

Les données pédagogiques vivent dans des modules de cours TypeScript typés, importés par `src/content/curriculum.ts`. Le seed Prisma copie ces champs dans les niveaux. Une route de détail authentifiée renvoie le contenu de l’étape demandée ; le client affiche le contenu et soumet l’exercice à `/api/attempts`. La carte et la landing page n’exposent plus d’URL Anthropic. La migration Prisma supprime `academy_url`; la migration Supabase remplace les placeholders et supprime `source_url`.

## Appels laissés à l’implémentation

- Les modules de cours sont répartis en fichiers autonomes afin de garder les textes relisibles.
- Chaque exercice demande une production courte que le scoreur existant peut évaluer.
- Le modèle d’évaluation reste celui de PromptQuest ; une validation de niveau 65/100 débloque la suite.
- Les thèmes de produits propriétaires sont formulés de façon générique afin que le contenu reste utile au-delà d’une seule marque.

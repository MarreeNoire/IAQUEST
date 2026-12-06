# PromptQuest — catalogue pédagogique IA

## But

Faire de la carte PromptQuest un vrai parcours d’initiation à l’intelligence artificielle, destiné aux débutants francophones. Le joueur apprend par petites séances jouables, avec situations concrètes, explications sans jargon inutile, consignes à formuler et corrigés commentés.

## Approche retenue

Le premier catalogue comprend sept domaines et six leçons par domaine (42 leçons). Chaque leçon enregistrée porte son objectif, une explication courte, un exercice, un exemple de correction et des repères d’évaluation. Les données éditoriales sont versionnées dans le code puis chargées par le seed PostgreSQL; l’écran de mission lit ces champs depuis l’API.

Le contenu est rédigé pour PromptQuest. Les plateformes éducatives servent à trouver des thèmes et des références à consulter, pas à aspirer des cours. Une ressource n’est réutilisable dans le SaaS que si sa licence exacte permet l’usage commercial, l’adaptation et la redistribution; l’attribution et le partage à l’identique sont enregistrés pour les contenus compatibles.

## Parcours

1. Repères sur l’IA : systèmes automatisés, apprentissage, supervision, catégories, limites, cycle d’un projet.
2. Données et modèles : exemples, variables, étiquettes, séparation des jeux, classification/régression, biais et fuite de données.
3. Réseaux de neurones : représentation, couches, apprentissage, généralisation, langage, vision.
4. IA générative et consignes : génération, contexte, consignes, vérification, multimodal, workflow.
5. Évaluer une IA : jeu de test, précision/rappel, comparaison, erreurs critiques, suivi, dérive.
6. IA responsable : données personnelles, biais, droits, transparence, accessibilité/énergie, analyse de risque.
7. Assistants et agents : outil, étapes, permissions, validation humaine, erreurs, prototype borné.

## Format de leçon

- Objectif de 5 minutes, une idée à la fois.
- « À retenir » en prose courte et un exemple de la vie scolaire, associative ou professionnelle.
- Exercice d’application immédiatement faisable.
- Exemple de réponse attendu avec explication des critères, sans prétendre que c’est l’unique bonne réponse.
- Chaque exercice demande de rédiger une consigne à un assistant; les XP évaluent uniquement la structure de cette consigne (contexte, ton, format, contraintes). Le corrigé permet à l’élève de vérifier le fond; le barème local ne prétend pas noter la justesse scientifique.

## Sources externes examinées

- Wikiversité francophone : textes libres sous CC BY-SA 3.0 et/ou GFDL selon les informations du projet; l’attribution, la source et le partage à l’identique s’appliquent. Vérifier les médias séparément. Référence : https://fr.wikiversity.org/wiki/Wikiversit%C3%A9:Citation_et_r%C3%A9utilisation_du_contenu_de_Wikiversit%C3%A9
- OpenLearn, *An introduction to artificial intelligence* : accès gratuit; page de cours indique une licence Creative Commons BY-NC et exclut les médias tiers. Référence consultée pour les thèmes seulement, pas intégrée ni adaptée dans PromptQuest : https://www.open.edu/openlearn/education-development/ai-matters/content-section-0
- OpenLearn, *AI fluency* : accès gratuit; vérifier les acknowledgements/licence de chaque unité et de chaque média avant réutilisation. Référence : https://www.open.edu/openlearn/digital-computing/ai-fluency
- OER Commons : catalogue de découverte; ses ressources ont des licences différentes, vérifiées à l’échelle de chaque ressource. Référence : https://help.oercommons.org/support/solutions/articles/42000120234-usage-rights
- FUN-MOOC : les conditions générales ne donnent pas une autorisation générale de reproduction/résumé/rediffusion; la page de chaque cours peut imposer des conditions supplémentaires. À utiliser comme orientation ou lien externe, pas comme source à scraper sans permission : https://www.fun-mooc.fr/fr/cgu/

## Hors périmètre

- Copier/crawler des cours complets, vidéos, images, quiz ou corrections de tiers.
- Utiliser un contenu CC-NC pour une offre SaaS ou adapter un contenu CC-ND.
- Présenter le score local comme un modèle d’IA ou comme une certification.
- Promettre une validation scientifique ou pédagogique par un établissement.

## Livraison

- Les 42 leçons originales figurent dans une source structurée unique et dans le seed PostgreSQL.
- Les objectifs de chaque cours et leurs leçons s’affichent sur la carte et dans le détail d’une mission.
- Chaque page de mission montre l’explication, l’exercice et l’exemple de correction dans une section consultable après l’essai.
- Prisma migration et seed sont reproductibles; un test vérifie la structure et l’exhaustivité du catalogue.

// Contenu éditorial de la leçon 3 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-03",
    order: 3,
    title: "Obtenir de meilleurs résultats",
    objective:
      "Reconnaître les difficultés courantes d’un début avec l’IA et appliquer les techniques de dépannage correspondantes, situer la maîtrise de l’IA et le modèle des 4D, et mettre en place une évaluation simple pour savoir si Claude convient à un flux de travail donné.",
    lesson: [
      "Quand tu commences à travailler avec Claude, tu rencontreras des moments où la réponse ne correspond pas tout à fait à ce que tu attendais. C’est normal — et c’est une occasion d’affiner ton approche plutôt qu’une preuve que l’outil ne sait pas faire. Cinq difficultés reviennent presque toujours, et chacune a une correction précise.",
      "La réponse est trop générique. La cause est presque toujours la même : ta requête ne contenait pas assez de contexte sur ta situation. Ajoute des détails sur ton audience, ton rôle ou tes contraintes. Au lieu de « Rédigez un e-mail sur le retard du projet », essaie : « Rédigez un e-mail à notre client professionnel expliquant que l’intégration logicielle sera retardée de deux semaines. Il a été patient jusqu’à présent, mais c’est le second retard. Gardez un ton professionnel mais contrit. »",
      "La réponse est trop longue, ou trop courte. Claude devine la longueur appropriée, et il devine souvent mal. Sois explicite : « Donne-moi un résumé en deux paragraphes », « Reste sous les 100 mots », ou « J’ai besoin d’une analyse complète — la longueur n’est pas un problème ». Une longueur nommée est une longueur obtenue.",
      "Claude n’a pas respecté ton format. Il a compris ce que tu voulais, mais pas comment tu voulais le voir présenté. Montre, ne te contente pas de dire : fournis un exemple du format, ou décris explicitement la structure — « Utilise des puces avec des en-têtes en gras pour chaque section ». C’est le même réflexe que pour un collègue : une maquette vaut mieux qu’une description.",
      "Tu as obtenu des informations présentées avec assurance qui se sont révélées fausses. Claude génère parfois des informations plausibles mais incorrectes, en particulier sur des faits précis ou des sujets de niche. Pour un travail à fort enjeu, vérifie les faits clés de manière indépendante, demande à Claude de citer ses sources ou d’indiquer son niveau de confiance, et utilise la recherche web pour ancrer les réponses dans des informations actuelles.",
      "Le ton n’est pas le bon. Claude adopte par défaut un ton utile et professionnel, qui ne correspond pas toujours à ton besoin. Décris le ton en langage simple — « Rends ceci plus conversationnel », « Cela devrait sonner autoritaire et formel » — et fournis un exemple d’écriture dans le style souhaité. Un échantillon de ton voix est plus efficace qu’un adjectif.",
      "Derrière ces corrections se trouve un changement d’état d’esprit : ta première requête produit rarement un résultat parfait, et c’est normal. Considère-la comme le début d’une conversation, pas comme une demande ponctuelle. Les utilisateurs efficaces traitent les premiers jets comme des points de départ, donnent des retours précis — « Fais-le plus court » convient, mais « Supprime les deux premiers paragraphes et rends la conclusion plus orientée vers l’action » est préférable — et savent quand repartir à zéro : si une conversation a dévié, ouvrir un nouveau chat avec une requête plus claire est parfois plus rapide que de la rediriger.",
      "Vient ensuite une notion plus large : la maîtrise de l’IA. C’est la capacité à collaborer efficacement avec les outils d’IA — pas seulement savoir sur quels boutons cliquer, mais développer le discernement nécessaire pour bien utiliser l’IA selon les situations. Le modèle des 4D, développé par le professeur Rick Dakan (Ringling College of Art and Design) et le professeur Joseph Feller (University College Cork), identifie quatre compétences qui se combinent.",
      "Délégation : décider quel travail doit être fait par des humains, quel travail par l’IA, et comment répartir les tâches entre eux — ce qui suppose de comprendre tes objectifs et les capacités de l’IA. Description : communiquer efficacement avec les systèmes d’IA, en définissant clairement les résultats souhaités, en guidant le processus et en spécifiant les comportements attendus. Discernement : évaluer de manière réfléchie et critique les résultats, processus et interactions de l’IA — qualité, exactitude, pertinence — et identifier les axes d’amélioration. Démarche responsable : utiliser l’IA de façon éthique, faire des choix réfléchis, maintenir la transparence et assumer la responsabilité du travail assisté par l’IA.",
      "Tu as déjà pratiqué ces compétences dans ce cours. Le cadre de requête de la leçon précédente — poser le décor, définir la tâche, préciser les règles — s’appuie sur la Description. Les techniques de dépannage ci-dessus font appel au Discernement et à la Démarche responsable. Pour approfondir les quatre compétences avec des exercices pratiques, le cours gratuit d’Anthropic sur la maîtrise de l’IA est le prolongement naturel.",
      "Reste la question la plus utile quand Claude prend une place grandissante dans ton travail : comment savoir s’il est réellement performant sur cette tâche précise ? C’est ici que le Discernement devient essentiel. Les évaluations — les « evals » — sont des moyens systématiques de tester la performance de Claude sur des types de tâches qui t’importent, et de développer l’intuition nécessaire pour juger ses résultats.",
      "Pourquoi cela vaut-il la peine ? Parce que ton travail est unique : Claude peut exceller en rédaction marketing et avoir besoin de plus de conseils sur la documentation technique de ton domaine. Une évaluation simple t’aide à comprendre où il apporte le plus de valeur, à identifier les tâches qui demandent plus de contexte ou d’exemples, et à renforcer ta confiance dans ses résultats pour les tâches récurrentes.",
      "L’approche ne demande aucune infrastructure. Rassemble 5 à 10 exemples d’une tâche que tu effectues régulièrement : des e-mails que tu as rédigés, des rapports que tu as créés, des analyses que tu as réalisées. Rédige ensuite des requêtes de test qui produiraient des résultats similaires, en incluant le contexte que tu aurais naturellement en faisant ce travail. Compare les réponses à tes exemples : Claude capture-t-il les informations clés ? Le ton et le style sont-ils appropriés ? Qu’est-ce qui manque ? Puis affine ton approche — ajuste les requêtes, ajoute un exemple de bon résultat, et repère les cas où une révision humaine reste indispensable.",
      "Un cas concret rend la boucle visible. Rio est directeur de programme chez Valley Veterans Services : chaque trimestre, il analyse la fréquentation du programme en parallèle des résultats en matière d’emploi — taux de participation, changements mensuels, corrélation entre fréquentation et placement — et cette analyse lui prend des heures. Il veut continuer à interpréter lui-même les résultats, mais se passerait bien du nettoyage des données et du chaos des formules.",
      "Il utilise donc les données du trimestre dernier comme cas de test : il sait exactement ce que ces données ont montré, puisqu’il les a analysées sans IA, et il a conservé les données brutes désordonnées. Sa première requête : « Je partage les données de fréquentation et les données de résultats en matière d’emploi de notre programme de formation professionnelle du trimestre dernier. Veuillez analyser les tendances de participation sur les trois mois et représenter graphiquement les corrélations entre les niveaux de fréquentation et le succès en matière d’emploi. Je suis particulièrement intéressé à comprendre si une fréquentation régulière prédit de meilleurs résultats de placement professionnel. »",
      "L’IA répond par un résumé, et Rio ne le prend pas pour un fait : il le confronte à ses dossiers. La corrélation entre fréquentation et placement est correctement identifiée, mais l’analyse manque un élément critique sur le programme combiné d’aide au logement et de placement. Il précise sa description en demandant de porter attention au type de programme, et l’IA corrige l’erreur. Rio note pour les trimestres suivants qu’il devra explicitement demander cette prise en compte. Il pousse alors plus loin — « Pouvez-vous aussi examiner cela en fonction du moment où les participants se sont inscrits ? » — et constate que l’IA peut aider à extraire les dates d’inscription, mais qu’il devra recouper ces résultats.",
      "Ce qui s’est joué là est la boucle délégation-démarche responsable : la démarche responsable d’évaluer les capacités du modèle change ce que l’on choisit de déléguer ensuite. Rio sait désormais qu’avec la bonne description l’IA reproduit fidèlement son analyse, mais aussi qu’il lui faut fournir les dates d’inscription dans les données — sinon elle tentera de les déduire, ce qu’il ne souhaite pas. Il dispose d’une approche testée pour le trimestre en cours, de notes claires sur les informations à inclure, et des points où une vérification humaine reste nécessaire.",
      "Et si tu n’es pas à l’aise avec les données, au point de ne pas repérer toi-même les lacunes ? L’IA peut aussi t’aider à réfléchir à une solution à laquelle tu n’aurais pas pensé : les modèles sont particulièrement doués pour le code, donc pour écrire une formule Excel ou remettre en forme des données désordonnées. Apporte ta question comme tu le ferais à un analyste de ton équipe, et demande des clarifications et des explications au fur et à mesure pour suivre le processus et comprendre le résultat.",
      "Une règle pour finir : la validation renforce la confiance, mais n’élimine pas la responsabilité. Tu restes responsable de vérifier que les résultats ont du sens et d’être transparent sur le rôle de l’IA dans ton analyse. Ce test fonctionne pour toute tâche analytique — analyse des donateurs, prévisions budgétaires, synthèse d’enquêtes, suivi des résultats : teste d’abord, valide ce qui fonctionne, puis applique avec plus de confiance, ou apprends ce qu’il ne faut pas déléguer.",
    ].join("\n\n"),
    example:
      "Une réponse trop générique se corrige en nommant ce qui manquait. « Rédige un e-mail sur le retard du projet » donne un texte vague ; « Rédige un e-mail à notre client professionnel expliquant que l’intégration logicielle sera retardée de deux semaines. Il a été patient jusqu’à présent, mais c’est le second retard. Garde un ton professionnel mais contrit » donne un texte utilisable. Même logique pour la longueur (« reste sous 100 mots »), le format (« puces avec en-têtes en gras ») et le ton (« rends ceci plus conversationnel »).",
    exercise:
      "Tu as demandé à Claude un e-mail annonçant un retard à ton client professionnel, et la réponse est trop générique : elle ne mentionne ni le second retard, ni la nouvelle date de livraison. Rédige le message de suivi qui relance Claude : rappelle le destinataire et l’enjeu, indique ce que la réponse doit corriger, précise le ton attendu et fixe une limite de longueur explicite, sans laisser Claude inventer une excuse commerciale. Écris ta réponse en quatre phrases.",
    correction:
      "La réponse que tu m’as donnée est trop générique : je prépare l’e-mail annonçant à notre client professionnel un retard de deux semaines sur l’intégration logicielle, et c’est le second retard après plusieurs mois où il est resté patient. Réécris ce message en nommant explicitement les deux retards et la nouvelle date de livraison, sans invoquer de cause technique que je n’ai pas validée. Garde un ton professionnel mais contrit, avec des excuses claires au début du message. Reste sous 150 mots et termine par une proposition d’appel de suivi, sans proposer de remise commerciale que je n’ai pas autorisée.",
    quiz: [
      {
        id: "q1",
        prompt: "La réponse est trop générique. Que conseille la leçon ?",
        options: [
          { id: "a", label: "Changer de modèle" },
          { id: "b", label: "Demander une réponse plus longue" },
          { id: "c", label: "Ajouter des détails sur ton audience, ton rôle et tes contraintes" },
        ],
        answer: "c",
        explanation:
          "Le cours écrit : ajoute des détails sur ton audience, ton rôle ou tes contraintes.",
      },
      {
        id: "q2",
        prompt: "Comment mener une évaluation simple ?",
        options: [
          { id: "a", label: "Rassembler 5 à 10 exemples et comparer les réponses" },
          { id: "b", label: "Installer une infrastructure de test" },
          { id: "c", label: "Poser une seule question au ressenti" },
        ],
        answer: "a",
        explanation:
          "L’approche décrite rassemble 5 à 10 exemples réels, puis compare les réponses à ces exemples.",
      },
      {
        id: "q3",
        prompt: "Quelles sont les quatre compétences du modèle des 4D ?",
        options: [
          { id: "a", label: "Délégation, description, discernement, démarche responsable" },
          { id: "b", label: "Cadre, tâche, règles, itération" },
          { id: "c", label: "Projets, Skills, connecteurs, artefacts" },
        ],
        answer: "a",
        explanation:
          "Le cours nomme les quatre compétences : délégation, description, discernement et démarche responsable.",
      },
    ],
  },
};

export default lessonEntry;

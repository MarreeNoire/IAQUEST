// Contenu éditorial de la leçon 10 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-10",
    order: 10,
    title: "Recherche pour les analyses approfondies",
    objective:
      "Expliquer ce que fait Recherche — une investigation systématique multi-sources —, identifier quand l’utiliser plutôt qu’une recherche web rapide, comprendre son usage du Raisonnement pour planifier, et rédiger des requêtes de recherche efficaces pour des investigations complexes.",
    lesson: [
      "Recherche transforme Claude d’un assistant conversationnel en enquêteur systématique. Elle est conçue pour les situations où une compréhension approfondie demande de rassembler des informations de plusieurs sources, de comparer des perspectives et de synthétiser le tout en recommandations exploitables. Avec Recherche activée, Claude ne répond pas seulement à ta question : il l’explore sous plusieurs angles, en combinant le web et tes intégrations connectées.",
      "Imagine un assistant de recherche compétent qui rassemble les informations, recoupe les sources et compile un rapport complet pendant que tu poursuis ton propre travail. Plutôt qu’une recherche unique, Claude agit de manière agentique : il enchaîne plusieurs recherches qui s’appuient les unes sur les autres, en déterminant à chaque étape ce qu’il faut investiguer ensuite.",
      "Ce travail prend du temps — quelques minutes ou plus, selon la question — et c’est normal : Claude peut lancer de nombreuses recherches à la fois, parfois dans des centaines de sources, et rassembler leurs résultats en une seule réponse. Recherche fonctionne avec le Raisonnement, ce qui lui permet de planifier son approche avant de chercher, de décomposer une demande complexe en éléments gérables, puis de rassembler ce dont chaque élément a besoin. Les citations, enfin, rendent la vérification facile : chaque affirmation renvoie à sa source, pour que tu puisses faire confiance au résultat ou le vérifier toi-même.",
      "Recherche est disponible sur les forfaits payants : Pro, Max, Ultra, Team et Enterprise.",
      "Quand utiliser Recherche. Elle est le bon outil quand tu as besoin de rapports complets synthétisant plusieurs sources, d’analyses approfondies sur le web et tes intégrations connectées (comme Google Workspace), d’investigations qui prendraient normalement des heures de travail manuel, d’analyses comparatives — évaluation de concurrents, options de fournisseurs — ou de rapports dont les citations doivent être vérifiables.",
      "C’est idéal pour l’analyse de marché et la veille concurrentielle, la planification de projets complexes comme un séminaire d’équipe ou un lancement de produit, la synthèse d’informations issues de tes e-mails, de ton calendrier et de tes documents, la création de documentation technique appuyée sur plusieurs sources, et la préparation de briefings nécessitant des informations actuelles et vérifiées.",
      "Quand utiliser autre chose. La recherche web rapide suffit si tu veux un fait précis — le cours actuel d’une action, l’adresse d’une entreprise —, si la réponse ne demande qu’une ou deux sources, ou si la rapidité compte plus que l’exhaustivité. Le Raisonnement, ou un niveau d’effort plus élevé, est le bon choix quand tu as besoin d’une analyse profonde sur un problème qui ne demande pas d’informations externes : mathématiques, débogage de code, analyse logique, raisonnement sur un problème plutôt que collecte d’informations. Et la Recherche intra-entreprise reste l’outil des connaissances internes — documents, fils Slack, e-mails, notes de réunion — pour les questions propres à ton organisation plutôt qu’au web public.",
      "Comment fonctionne Recherche, en quatre étapes. Un : Claude planifie son approche — il décompose la demande, identifie les informations nécessaires et décide comment investiguer les différents angles. Deux : il effectue plusieurs recherches qui s’appuient les unes sur les autres, en poursuivant les pistes prometteuses et en comblant les lacunes sans que tu aies à diriger chaque étape. Trois : il synthétise — après avoir rassemblé des informations de plusieurs sources, y compris le web et toute intégration connectée comme Gmail, Google Calendar ou Google Drive, il compile un rapport complet et organisé. Quatre : il fournit des citations, chaque affirmation renvoyant à sa source.",
      "En pratique : clique sur le bouton + en bas à gauche de l’interface, sélectionne Recherche dans le menu — elle apparaît en surbrillance une fois activée —, saisis ta requête et valide. Claude travaille en arrière-plan et tu vois des indicateurs de progression pendant qu’il cherche et analyse. Un prérequis : la recherche web doit être activée pour que Recherche fonctionne ; si ce n’est pas le cas, active-la depuis le même menu +. Si tu disposes de la nouvelle expérience Claude, il n’y a pas de bascule : Claude cherche sur le web quand c’est utile.",
      "Quatre conseils pour des requêtes efficaces, d’autant plus rentables qu’une exécution prend des minutes. Sois précis sur tes objectifs : plutôt que « parle-moi du marché des véhicules électriques », demande « analyse le marché des batteries de véhicules électriques — identifie les principaux acteurs, les tendances technologiques et les défis de la chaîne d’approvisionnement susceptibles d’affecter les décisions d’investissement ».",
      "Précise les sections ou la structure que tu veux : Claude organisera ses résultats autour de la structure fournie — par exemple « compare les options de lieux pour un séminaire d’équipe, en incluant : l’emplacement et l’accessibilité, l’espace de réunion et les équipements, les options de restauration, et les considérations tarifaires ». Inclus les contraintes pertinentes : budget, délais, exigences géographiques, qui concentrent les recherches sur les options réellement utiles. Et si tu ne sais pas formuler, demande à Claude de t’aider à rédiger une meilleure requête Recherche avant d’activer la fonctionnalité.",
      "Avec des intégrations connectées, Recherche devient plus puissante encore. Trois exemples : « résume ce qui a été discuté à propos du Projet X dans mes e-mails et sur Slack, puis recherche les meilleures pratiques du secteur pour des initiatives similaires » ; « examine mes engagements d’agenda pour la semaine prochaine et recherche chaque entreprise avec laquelle j’ai une réunion » ; « trouve tous les documents internes relatifs à notre stratégie tarifaire et compare-les avec le positionnement de nos concurrents ». Tu peux orienter Claude explicitement : « récupère le contexte pertinent depuis mon Google Drive » ou « inclus les éléments issus de mes e-mails récents sur ce sujet ».",
    ].join("\n\n"),
    example:
      "« Comparez les trois fournisseurs de paie que nous envisageons — tarification, délai de mise en œuvre et qualité du support — et donnez-moi des sources que je peux vérifier. » Voilà une requête qui appelle Recherche : plusieurs fournisseurs, plusieurs axes de comparaison, des sources vérifiables. La même question posée à une recherche web rapide ne renverrait que quelques liens à recouper à la main, et le Raisonnement seul n’aurait aucune donnée externe sur laquelle raisonner.",
    exercise:
      "Tu dois choisir un outil de paie pour ton entreprise. Rédige la requête de Recherche qui produira un comparatif réellement exploitable : nomme le destinataire du rapport et la décision qu’il sert, précise les fournisseurs et les axes de comparaison attendus ainsi que la structure du rapport, indique le ton et la forme attendus, et fixe une limite explicite sur ce qui doit être signalé plutôt que comblé. Écris ta requête en quatre phrases.",
    correction:
      "Je prépare la décision d’achat de notre futur outil de paie, et le rapport de comparaison que je te demande est destiné au comité de direction qui tranchera le trimestre prochain. Compare trois fournisseurs de paie adaptés à une entreprise de 40 salariés en France, sur quatre axes : tarification, délai de mise en œuvre, qualité du support et conformité réglementaire. Structure le rapport autour de ces quatre sections, avec un tableau comparatif final, sur un ton factuel, sans recommandation commerciale. Cite une source vérifiable pour chaque affirmation et signale explicitement les points où les sources se contredisent ou manquent, au lieu de combler les lacunes.",
    quiz: [
      {
        id: "q1",
        prompt: "Quand la leçon conseille-t-elle Recherche ?",
        options: [
          { id: "a", label: "Pour déboguer du code" },
          { id: "b", label: "Pour un comparatif de plusieurs sources avec citations" },
          { id: "c", label: "Pour le cours d’une action" },
        ],
        answer: "b",
        explanation:
          "Le cours range Recherche du côté des analyses comparatives et des rapports dont les citations sont vérifiables.",
      },
      {
        id: "q2",
        prompt: "Comment Claude organise-t-il Recherche ?",
        options: [
          { id: "a", label: "Il attend que tu donnes chaque source" },
          { id: "b", label: "Il planifie, enchaîne les recherches, synthétise et cite" },
          { id: "c", label: "Il lit un seul résultat" },
        ],
        answer: "b",
        explanation:
          "Le cours décrit quatre étapes : planifier, enchaîner les recherches, synthétiser, citer les sources.",
      },
      {
        id: "q3",
        prompt: "Que faut-il activer pour que Recherche fonctionne ?",
        options: [
          { id: "a", label: "Google Drive" },
          { id: "b", label: "Un Project" },
          { id: "c", label: "La recherche web" },
        ],
        answer: "c",
        explanation:
          "Le cours note un prérequis : la recherche web doit être activée pour que Recherche fonctionne.",
      },
    ],
  },
};

export default lessonEntry;

// Contenu éditorial de la leçon 1 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-01",
    order: 1,
    title: "Qu’est-ce que Claude ?",
    objective:
      "Expliquer ce qu’est Claude et les principes qui guident sa conception, décrire ses principales capacités et ce qui le distingue d’un simple chatbot, et distinguer une demande qui relève d’une barre de recherche de celle qui demande un partenaire de réflexion.",
    lesson: [
      "Claude est bien plus qu’un chatbot : c’est un assistant IA conçu pour être ton partenaire de réflexion. Là où un moteur de recherche renvoie des liens et un chatbot répond à une question, Claude travaille avec toi sur un problème : il lit tes documents, structure ta pensée, rédige avec toi et accepte d’être corrigé. Cette leçon te montre ce qui le rend différent et comment il s’intègre dans une journée de travail ordinaire.",
      "À un niveau global, Claude est guidé par des principes qui l’aident à éviter les résultats toxiques ou discriminatoires, à refuser d’aider quelqu’un à se livrer à des activités illégales ou contraires à l’éthique, et à se comporter comme un système d’IA sûr et bénéfique. Cette approche s’appelle la Constitutional AI : Claude est entraîné à s’aligner sur des valeurs humaines explicites et à fonctionner de manière transparente. Concrètement, cela veut dire qu’il te dira quand il n’est pas sûr, qu’il refusera certaines demandes, et qu’il t’expliquera pourquoi plutôt que de te laisser deviner.",
      "Claude est capable d’une grande variété de tâches conversationnelles et de traitement de texte tout en conservant un haut degré de fiabilité et de prévisibilité : synthèse, recherche, écriture créative et collaborative, questions-réponses, codage, et bien plus. Considère-le comme un partenaire de réflexion qui t’aide à résoudre des problèmes complexes et à sortir de situations difficiles — pas seulement comme un dispositif qui répond à de simples questions.",
      "Il est aussi conçu pour être pilotable et collaboratif. Claude peut recevoir des instructions sur sa personnalité, son ton et son comportement ; les utilisateurs rapportent qu’il est beaucoup moins susceptible de produire des résultats nuisibles, plus facile à converser et plus pilotable, ce qui permet d’obtenir le résultat souhaité avec moins d’efforts. En pratique : tu peux lui dire « sois direct », « pose-moi des questions avant de commencer », « garde un ton institutionnel », et le comportement suit.",
      "Voici les domaines où Claude excelle. La rédaction et la création de contenu : publications pour les réseaux sociaux, e-mails professionnels, rapports complexes — tu itères ensemble sur la structure et la clarté jusqu’à ce que ta voix ressorte. La recherche et l’analyse : explorer des angles, compiler des résultats, analyser des données pour faire émerger des enseignements, avec des documents téléversés que Claude aide à rendre compréhensibles.",
      "Cette capacité à absorber des documents vient de sa grande fenêtre de contexte : plus de 200 000 jetons, soit environ 500 pages de texte ou plus, et jusqu’à 1 million de jetons sur les forfaits Pro, Max, Ultra, Team et Enterprise lors de l’utilisation de modèles pris en charge. Cela permet à Claude de prendre en compte des documents volumineux au sein d’une même conversation, sans que tu aies à découper le travail en morceaux.",
      "Le codage est l’une de ses plus grandes forces : ses performances sur des tâches réelles lui permettent d’écrire, de déboguer et d’expliquer du code dans de multiples langages. La résolution de problèmes et le raisonnement viennent ensuite : Claude gère des tâches cognitives complexes, des problèmes mathématiques, la réflexion stratégique et l’analyse. Il peut répondre presque instantanément ou prendre le temps de raisonner au préalable — une capacité appelée Raisonnement — et traiter un problème étape par étape avant de répondre quand l’analyse le demande.",
      "Enfin, Claude est un outil pour apprendre. Que tu acquières une nouvelle compétence, explores un domaine inconnu ou affrontes un défi complexe, il s’adapte à ton style et à ton rythme. Tu peux aussi lui demander de guider ton raisonnement plutôt que de fournir la réponse, ce qui développe l’esprit critique au lieu de le court-circuiter.",
      "Reste la question la plus utile : est-ce que ma demande a besoin de Claude, ou est-ce qu’une barre de recherche suffit ? Certaines demandes sont plus proches l’une de l’autre qu’il n’y paraît. « Quel est le taux de change entre le dollar et l’euro aujourd’hui ? » est une requête factuelle : un moteur de recherche la traite très bien. « Aide-moi à décider si je dois facturer en euros ou en dollars mes prochains contrats » demande un partenaire de réflexion : il faut ton contexte, tes contraintes, un raisonnement, des questions. La formulation peut masquer le besoin réel — un « trouve-moi des idées de séminaire » ressemble à une recherche, mais c’est un travail de conception.",
      "Côté accès, Claude est l’intelligence — l’assistant avec lequel tu apprends à travailler dans ce cours. Cette même intelligence est disponible à travers plusieurs interfaces, chacune adaptée à un type de tâche. Claude.ai, avec ses applications web, de bureau et mobiles, est le moyen principal : poser des questions, élaborer des idées, créer et modifier des documents. C’est l’interface sur laquelle ce cours se concentre.",
      "Autour d’elle : Claude Code, outil de codage agentique conçu pour les développeurs mais utilisable pour toutes sortes de manipulations de fichiers sur ton ordinateur — il modifie des fichiers, exécute des commandes, crée des commits. Claude Tag intègre Claude directement dans Slack, dans l’en-tête de l’assistant de n’importe quel canal ou en mentionnant Claude dans un fil ; en connectant Slack, Claude cherche dans les canaux, les messages directs et les fichiers partagés pour trouver le contexte nécessaire. Claude Design transforme des idées en interfaces : tu décris ce que tu veux, ou tu pars d’un croquis ou d’une capture d’écran, et il produit un prototype interactif à affiner et à transmettre à ton équipe, dans n’importe quelle conversation ou dans l’espace dédié claude.ai/design. Claude for Microsoft 365 s’intègre en barre latérale dans Excel, PowerPoint, Word et Outlook : tu analyses, tu rédiges et tu modifies directement dans le document déjà ouvert, et le contexte circule d’une application à l’autre.",
      "Les applications Claude existent pour tous les forfaits — Free, Pro, Max, Ultra, Team et Enterprise — et tes conversations, tes Projets, ta Mémoire et tes préférences se synchronisent sur tous tes appareils dès que tu es connecté. Que tu sois à ton bureau ou en déplacement, Claude est disponible via le web, le bureau et le mobile.",
      "La feuille de route du cours suit cinq étapes. Rencontrer Claude : ce qu’il est, comment lui parler, comment obtenir d’excellents résultats. Organiser ton travail et tes connaissances : comment les Projets et les Skills donnent à Claude une structure et des connaissances réutilisables, et où se trouvent les artéfacts que tu crées avec lui. Étendre la portée de Claude : comment les connecteurs, la recherche intra-entreprise et la recherche web intègrent tes outils et le web à la conversation. Tout assembler : à quoi ressemble Claude en action selon les rôles, et où d’autre tu peux travailler avec lui. Conclusion et badge : où aller ensuite, et comment obtenir ton badge.",
      "Avant de passer à la suite, prends ton agenda et repère deux ou trois tâches de la semaine où Claude pourrait te servir de partenaire de réflexion plutôt que de moteur de réponse. C’est le meilleur point de départ : tes propres tâches, pas des exemples abstraits.",
    ].join("\n\n"),
    example:
      "« Quel est le taux de change euro-dollar aujourd’hui ? » → une barre de recherche suffit, et Claude te répondra de la même façon qu’elle : par un chiffre. « Je prépare la revue trimestrielle de mon équipe support et mes chiffres de satisfaction baissent ; aide-moi à comprendre pourquoi et à décider quoi présenter » → c’est un travail de partenaire de réflexion : il faut ton contexte, tes données, des hypothèses à confronter et un raisonnement. La même formulation peut cacher l’un ou l’autre : « trouve-moi des idées d’atelier » ressemble à une recherche, alors que tu attends une conception.",
    exercise:
      "Reprends une tâche réelle de ta semaine qui demande un vrai travail avec Claude, pas une simple recherche. Rédige la demande que tu lui enverrais : situe le contexte en nommant le destinataire du résultat et son enjeu, précise le ton attendu, et fixe une limite explicite sur ce que Claude ne doit pas faire. Écris ta demande en trois phrases.",
    correction:
      "Je prépare la note de synthèse trimestrielle de mon équipe support, destinée au comité de direction qui n’a lu aucun des rapports détaillés et qui doit décider des recrutements du trimestre. Rédige à partir des trois documents joints une synthèse de cinq puces maximum sur un ton direct et factuel, sans jargon interne et sans recommandation inventée. Si une donnée manque dans les pièces jointes, signale la lacune au lieu de la combler par une estimation.",
    quiz: [
      {
        id: "q1",
        prompt: "Qu’appelle-t-on la Constitutional AI ?",
        options: [
          { id: "a", label: "Un forfait réservé aux entreprises" },
          { id: "b", label: "Un mode qui limite la longueur des réponses" },
          { id: "c", label: "L’approche qui aligne Claude sur des valeurs humaines explicites" },
        ],
        answer: "c",
        explanation:
          "Le cours écrit : cette approche s’appelle la Constitutional AI, et Claude est entraîné à s’aligner sur des valeurs humaines explicites.",
      },
      {
        id: "q2",
        prompt: "La leçon oppose deux usages. Lequel demande un partenaire de réflexion ?",
        options: [
          { id: "a", label: "Décider comment facturer ses prochains contrats" },
          { id: "b", label: "Connaître la capitale de l’Australie" },
          { id: "c", label: "Connaître le taux de change du jour" },
        ],
        answer: "a",
        explanation:
          "Le cours prend cet exemple : « Aide-moi à décider si je dois facturer en euros ou en dollars » demande un partenaire de réflexion.",
      },
      {
        id: "q3",
        prompt: "Quelles interfaces la leçon cite-t-elle autour de Claude.ai ?",
        options: [
          { id: "a", label: "Uniquement la version web" },
          { id: "b", label: "Claude Code, Claude Tag, Claude Design et Claude for Microsoft 365" },
          { id: "c", label: "Seulement l’application mobile" },
        ],
        answer: "b",
        explanation:
          "Le cours liste Claude Code, Claude Tag dans Slack, Claude Design et Claude for Microsoft 365.",
      },
    ],
  },
};

export default lessonEntry;

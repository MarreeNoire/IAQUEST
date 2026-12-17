// Contenu éditorial de la leçon 2 du parcours `projects-claude`.
const lessonEntry = {
  territory: {
    slug: "projects-claude",
    title: "Claude au quotidien : Projects et connecteurs",
    description: "Organise ton contexte dans un Project, puis connecte tes outils pour que Claude travaille avec tes vraies données.",
    outcome: "Configurer un Project réutilisable et brancher les connecteurs dont tu as besoin, avec les bonnes autorisations.",
    duration: "45 min",
    order: 1,
  },
  lesson: {
    sourceId: "iamode-connecteurs-01",
    order: 2,
    title: "Prise en main des connecteurs",
    objective:
      "Connecter un outil à Claude, vérifier et ajuster ses autorisations, puis lui confier une tâche qui traverse plusieurs sources.",
    lesson: [
      "Connecte les outils que tu utilises déjà pour transformer Claude en partenaire de productivité plus performant. Claude sait déjà écrire, commenter, créer, coder, rédiger ou concevoir. Il devient bien plus efficace quand tu lui donnes plus d’accès : c’est ce que permettent les connecteurs.",
      "Un connecteur donne à Claude accès à tes connaissances et à tes fichiers dans une application prise en charge, y compris le droit d’effectuer des actions dans la source connectée. Claude est mieux informé, donc ses réponses sont plus utiles. Avec la gestion des fichiers, il peut par exemple lire tes documents téléversés, analyser des feuilles de calcul, créer des présentations et générer des rapports, tout en gardant en tête tes objectifs plus larges et le contexte complet du travail.",
      "Pour commencer, va dans la partie inférieure gauche de ta fenêtre de discussion Claude et clique sur Recherche et outils. Le sous-menu affiche les connecteurs déjà disponibles, un bouton pour ajouter des connexions et un bouton pour gérer les connecteurs.",
      "Clique sur Ajouter des connecteurs : un répertoire s’ouvre, avec des connecteurs qui fonctionnent avec des outils web comme avec tes fichiers locaux sur ordinateur de bureau. Il couvre la productivité, la communication, le développement, les affaires, l’automatisation et les extensions de bureau. Choisis un connecteur et suis les étapes qui lui sont propres : la configuration est gérée de façon sûre et automatique via le Model Context Protocol, ou MCP.",
      "Une fois le connecteur configuré, tu peux utiliser son contexte et effectuer des actions dans l’outil connecté. Le moyen le plus simple de vérifier que la connexion fonctionne : demander à Claude s’il a accès à un outil précis.",
      "Quand tu cliques sur une connexion, tu vois exactement les autorisations dont elle dispose. Tu peux les activer, les désactiver, ou les parcourir pour trouver des idées de travail à mener ensemble. Pour ajouter, retirer un connecteur ou consulter la liste détaillée des connecteurs disponibles, passe par Gérer les connecteurs.",
      "Quand les connecteurs et la recherche web sont activés, Claude décide s’il doit utiliser tes sources pour répondre. Tu peux toujours ajouter dans ta requête une instruction explicite pour employer l’un ou l’autre. Les connecteurs n’apportent pas seulement du contexte : ils créent un pont dynamique entre les outils avec lesquels tu travailles.",
      "Exemple concret. C’est vendredi en fin d’après-midi et il te faut les notes de version du dernier sprint. Au lieu de parcourir les tickets un par un et d’essayer de te souvenir de ce que fait chaque fonctionnalité, demande simplement : « Récupère les tickets terminés du sprint de production de cette semaine et crée des notes de version de produit en utilisant notre modèle de communication standard. »",
      "Claude se connecte alors automatiquement à Linear, identifie les tickets terminés du sprint et récupère les descriptions réelles des fonctionnalités, des corrections de bugs et des améliorations. Il retrouve ensuite ton modèle de notes de version dans tes fichiers, sans que tu aies à chercher dans des dossiers ni à te souvenir où il est enregistré. En quelques instants, tu obtiens des notes de version avec des détails réels, une mise en forme correcte et le style de ton entreprise : ce n’est pas une description générique, c’est le travail que ton équipe a livré, prêt à être partagé avec des détails techniques précis.",
      "La même approche vaut pour tout ton flux de travail : les notes de réunion deviennent des tâches de projet, les mises à jour de projet deviennent des synthèses exécutives, la documentation devient des conceptions visuelles. Visite claude.ai/directory pour parcourir les connecteurs disponibles et commencer.",
    ].join("\n\n"),
    example:
      "« Récupère les tickets terminés du sprint de production de cette semaine et crée des notes de version de produit en utilisant notre modèle de communication standard. » Une seule demande, deux sources : Linear pour le contenu réel, un dossier de fichiers pour le modèle.",
    exercise:
      "Tu travailles dans une équipe produit qui suit ses tickets dans Linear et garde ses modèles de documents dans un dossier partagé connecté. Les notes de version seront lues par l’équipe support et par les parties prenantes du projet. Rédige la demande à envoyer à Claude pour produire les notes de version du sprint qui vient de se terminer : nomme les deux sources à consulter, impose un format (un titre, puis trois sections : Nouveautés, Corrections, Améliorations), précise le ton attendu et ajoute une contrainte explicite pour éviter les détails inventés.",
    correction:
      "Ces notes de version sont destinées à l’équipe support et aux parties prenantes du projet. En te connectant à Linear et au dossier partagé des modèles, récupère les tickets terminés du sprint qui vient de se terminer. Utilise le modèle « notes de version » présent dans le dossier Modèles. Rends un titre, puis trois sections : Nouveautés, Corrections, Améliorations, en reprenant les descriptions réelles des tickets. Ton professionnel et factuel, sans vocabulaire marketing. Ne mentionne que les tickets réellement présents dans Linear : si une information manque, cite l’identifiant du ticket plutôt que d’inventer un détail.",
    quiz: [
      {
        id: "q1",
        prompt: "Par quel protocole la configuration d’un connecteur est-elle gérée ?",
        options: [
          { id: "a", label: "Le mode RAG" },
          { id: "b", label: "Le Model Context Protocol (MCP)" },
          { id: "c", label: "Les préférences utilisateur" },
        ],
        answer: "b",
        explanation:
          "Le cours écrit : la configuration est gérée de façon sûre et automatique via le Model Context Protocol, ou MCP.",
      },
      {
        id: "q2",
        prompt: "Que vois-tu quand tu cliques sur une connexion ?",
        options: [
          { id: "a", label: "Ses autorisations, que tu peux activer ou désactiver" },
          { id: "b", label: "La liste de tes Projets" },
          { id: "c", label: "Un résumé de tes conversations" },
        ],
        answer: "a",
        explanation:
          "Quand tu cliques sur une connexion, tu vois exactement les autorisations dont elle dispose.",
      },
      {
        id: "q3",
        prompt: "Quand les connecteurs et la recherche web sont activés, qui décide d’utiliser tes sources ?",
        options: [
          { id: "a", label: "Le connecteur, selon ses autorisations" },
          { id: "b", label: "Toi, avant chaque message" },
          { id: "c", label: "Claude, et tu peux le lui demander dans ta requête" },
        ],
        answer: "c",
        explanation:
          "Le cours dit que Claude décide s’il doit utiliser tes sources, et que ta requête peut le demander explicitement.",
      },
    ],
  },
};

export default lessonEntry;

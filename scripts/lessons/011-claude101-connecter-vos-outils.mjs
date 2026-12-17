// Contenu éditorial de la leçon 8 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-08",
    order: 8,
    title: "Connecter vos outils",
    objective:
      "Expliquer ce que sont les connecteurs et pourquoi ils changent le travail avec Claude, parcourir l’annuaire et configurer une première connexion — connecteur web ou extension pour ordinateur — puis utiliser les outils connectés dans les conversations en connaissant les règles d’accès.",
    lesson: [
      "La majeure partie de ton travail se déroule en dehors de la conversation : la feuille de calcul avec les chiffres du trimestre, le fil d’e-mails où une décision a été prise, l’outil de suivi de projet avec les échéances de ton équipe. Les connecteurs permettent à Claude d’accéder aux outils qui hébergent ce travail, pour que tu puisses l’interroger sur le fichier ou le fil réel plutôt que d’en coller une copie. Une fois un outil connecté, Claude peut l’explorer, y lire des informations et, quand le connecteur le permet, y effectuer des actions en ton nom.",
      "Les connecteurs transforment Claude d’un assistant en collaborateur informé : il travaille avec les mêmes outils, données et contexte que toi au quotidien, au lieu de démarrer chaque conversation depuis zéro. Ils lui permettent de lire, et d’agir selon les autorisations accordées : rechercher dans tes fichiers, récupérer des documents, analyser des données, créer du contenu, mettre à jour des enregistrements. Connecter un outil demande une authentification et une vérification des autorisations, et tu peux le déconnecter à tout moment.",
      "Le Model Context Protocol (MCP) alimente les connecteurs. Considère-le comme un USB-C pour l’IA : un standard universel qui permet à Claude de se connecter à de nombreuses applications via une interface unique et cohérente. Parce que le standard est ouvert, des développeurs peuvent créer des connecteurs pour n’importe quel outil, et ces connecteurs fonctionnent avec Claude sans adaptation.",
      "Deux types de connecteurs. Les connecteurs web relient Claude à des services cloud : Google Drive, Notion, Slack, Asana, Gmail, Linear, Stripe, et bien d’autres. Les extensions pour ordinateur s’exécutent localement, via l’application Claude Desktop, et donnent à Claude accès à tes fichiers locaux et à tes applications natives. Tu ne sais pas lequel choisir ? Regarde où se trouve le travail : extension pour ordinateur pour les fichiers et outils locaux, connecteur web pour un service hébergé sur Internet.",
      "Une nuance qui évite bien des recherches infructueuses : l’annuaire répertorie des connecteurs, pas des applications individuelles, et une entrée peut couvrir plusieurs outils. Le connecteur Atlassian, par exemple, donne accès à la fois à Jira et à Confluence — cherche Atlassian, pas Jira ni Confluence. Si un outil dont tu as besoin n’a pas d’entrée, tu peux parfois l’ajouter comme connecteur personnalisé. Tu peux aussi parcourir les connecteurs depuis Claude, ou en ajouter un depuis le menu + de n’importe quelle conversation ; sur certains comptes, ils sont répertoriés avec les plug-ins.",
      "Configurer un connecteur web se fait en cinq gestes. Un : trouve le connecteur dans l’annuaire. Deux : sélectionne-le et connecte-le à Claude — sur Team et Enterprise, un propriétaire de l’organisation doit d’abord l’ajouter pour votre organisation. Trois : authentifie-toi, en étant redirigé vers la page de connexion du service et en utilisant tes identifiants existants. Quatre : examine les autorisations spécifiques demandées, puis autorise l’accès. Cinq : reviens dans Claude et teste avec une demande simple, comme « peux-tu accéder à mon [nom de l’outil] ? ». Une fois connecté, Claude peut rechercher, lire et parfois agir dans ce service, selon ce que tu as accordé.",
      "Les extensions pour ordinateur, elles, passent par l’application Claude Desktop et non par l’interface web : elles permettent d’interagir avec des applications locales, ton système de fichiers et des fonctions natives de macOS ou Windows. Trois exemples : l’accès aux fichiers locaux pour lire et organiser des documents, le contrôle du navigateur pour des tâches web automatisées, l’intégration d’applications natives de bureau. Pour en installer une : télécharge et installe Claude Desktop, ouvre Paramètres, cherche « Extensions », clique dessus, parcours la liste et clique sur « Installer », puis suis les éventuelles étapes de configuration propres à l’extension.",
      "Une fois tes outils connectés, Claude en tient compte quand il répond. En gestion de projet (Asana, Linear, Jira) : « quelles sont mes tâches les plus prioritaires cette semaine ? », « crée une nouvelle tâche pour la révision de la proposition de budget du T4 », « résume l’état de notre projet de lancement de produit ». En communication (Slack, Gmail) : « trouve le fil d’e-mails où nous avons discuté du contrat fournisseur », « rédige une réponse au dernier message du canal #marketing », « qu’a décidé l’équipe sur le calendrier lors de la discussion d’hier ? ».",
      "En documentation (Notion, Google Drive, Confluence) : « cherche dans notre documentation nos directives sur le ton de la marque », « résume les notes de la revue de produit de la semaine dernière », « que dit notre guide de style sur les contractions ? ». En outils métiers (Stripe, PayPal, HubSpot) : « montre-moi les tendances de chiffre d’affaires du trimestre dernier », « quel est le statut de l’opportunité Acme Corp ? », « liste les transactions récentes de plus de 1 000 $ ».",
      "Un point de vigilance sur la logique d’usage : connecter une source ne fait que donner à ta demande un endroit vers lequel pointer. Ce n’est pas une raison pour Claude d’aller chercher de lui-même sans y être invité. Une demande complète et autonome — « rédige une brève mise à jour sur le projet budgétaire pour mon manager » — reste traitée à partir de tes seuls mots ; c’est en nommant la source ou l’information attendue que tu lui ouvres l’accès utile.",
      "Sécurité et autorisations. Quand tu connectes Claude à des services externes, tu lui accordes un accès en lecture, parfois en modification, aux données de ces services. Trois règles. L’accès est limité : les autorisations sont spécifiques aux besoins du connecteur et tu peux activer ou désactiver chacune d’elles dans le menu de l’application. Claude voit ce que tu vois : il n’accède qu’aux données auxquelles tu as accès — connecter ta messagerie professionnelle ne lui ouvre pas la boîte de réception de ta direction, seulement la tienne. Et tout est révocable à tout moment, depuis tes connecteurs ou depuis les paramètres de sécurité du service tiers.",
      "Comme pour les Skills, tu peux trouver ou créer des connecteurs personnalisés : applique la même prudence, en n’installant que des connecteurs provenant de sources fiables.",
    ].join("\n\n"),
    example:
      "« Voici les chiffres du trimestre, peux-tu les analyser ? » demande de coller une copie. « Interroge la feuille de calcul du T4 dans Drive et croise-la avec les décisions du canal #projet-budget sur Slack » demande à Claude d’aller lire les sources réelles : la réponse cite le fichier et le fil, et se met à jour quand ils changent. C’est toute la différence entre décrire son travail et le connecter.",
    exercise:
      "Tu veux un point de situation sur le projet budgétaire, en t’appuyant sur tes outils connectés. Rédige la demande à envoyer à Claude : nomme les sources à interroger et ce que tu attends de chacune, précise le destinataire et son usage, indique le ton et la forme attendus, et fixe une limite explicite sur ce que Claude ne doit ni inventer ni faire de lui-même. Écris ta demande en quatre phrases.",
    correction:
      "Je veux un point de situation sur le projet budgétaire, destiné à mon manager qui doit le lire en trois minutes avant son comité d’investissement. Interroge Asana pour les échéances de la semaine, Gmail pour la dernière décision sur le budget T4 et le canal #projet-budget sur Slack pour les arbitrages, puis croise les trois sources. Rédige le point sur un ton direct et factuel, avec trois puces maximum — avancement, risques, prochaine étape — et cite la source de chaque information. Si une donnée manque dans les outils connectés, dis-le clairement au lieu de la compléter, et ne crée aucune tâche dans Asana sans ma confirmation.",
    quiz: [
      {
        id: "q1",
        prompt: "À quoi la leçon compare-t-elle le MCP ?",
        options: [
          { id: "a", label: "À un mode RAG" },
          { id: "b", label: "À un USB-C pour l’IA" },
          { id: "c", label: "À un forfait entreprise" },
        ],
        answer: "b",
        explanation:
          "Le cours le décrit comme un USB-C pour l’IA : un standard universel et ouvert.",
      },
      {
        id: "q2",
        prompt: "Quel type de connecteur donne accès à tes fichiers locaux ?",
        options: [
          { id: "a", label: "Une extension pour ordinateur" },
          { id: "b", label: "Un Project" },
          { id: "c", label: "Un connecteur web" },
        ],
        answer: "a",
        explanation:
          "Les extensions pour ordinateur s’exécutent localement, via l’application Claude Desktop, et donnent accès à tes fichiers locaux.",
      },
      {
        id: "q3",
        prompt: "À quelles données Claude accède-t-il via un connecteur ?",
        options: [
          { id: "a", label: "À celles de tes collègues" },
          { id: "b", label: "À celles de toute l’organisation" },
          { id: "c", label: "À celles auxquelles tu as déjà accès" },
        ],
        answer: "c",
        explanation:
          "Le cours écrit : Claude voit ce que tu vois, il n’accède qu’aux données auxquelles tu as accès.",
      },
    ],
  },
};

export default lessonEntry;

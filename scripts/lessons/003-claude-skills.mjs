// Contenu éditorial de la leçon 3 du parcours `projects-claude`.
const lessonEntry = {
  territory: {
    slug: "projects-claude",
    title: "Claude au quotidien",
    description: "Projects pour le contexte accumulé, connecteurs pour tes outils, Skills pour tes procédures : construis ton espace de travail avec Claude.",
    outcome: "Choisir le bon mécanisme (requête, Project, connecteur, Skill) et transformer une tâche répétée en Skill fiable.",
    duration: "1 h 10 min",
    order: 1,
  },
  lesson: {
    sourceId: "iamode-skills-01",
    order: 3,
    title: "Créer et utiliser des Skills",
    objective:
      "Distinguer Skills, Projects, instructions personnalisées et requêtes ponctuelles, puis transformer une tâche que tu répètes en Skill testé.",
    lesson: [
      "Tu utilises peut-être déjà les Projects pour certains travaux. Ils prennent tout leur sens quand le contexte s’accumule dans le temps : le lancement d’un produit dont les plans évoluent, une recherche qui s’appuie sur des résultats précédents, une campagne qui dure plusieurs semaines. Tu y téléverses des documents, tu constitues un historique de conversation, tout reste organisé dans un même espace. Mais les Projects sont limités à leur périmètre : le contexte que tu y déposes n’existe que là.",
      "Les Skills, eux, fonctionnent partout. Tu crées un Skill une seule fois et il est disponible dans n’importe quelle conversation : conversations classiques, conversations à l’intérieur d’un Project, tout ton travail avec Claude. Un Skill s’active automatiquement quand tu l’évoques, peu importe où tu travailles.",
      "La règle de partage est simple. Les Skills servent aux procédures répétables que tu veux voir appliquées automatiquement : tes directives de marque, ton cadre d’analyse, ton format de rapport. Les Projects servent aux travaux qui demandent un contexte accumulé : un lancement de produit, un projet de recherche, une campagne en cours. Et tu utilises les deux ensemble quand ton travail gagne à la fois un contexte persistant et des procédures standardisées.",
      "Les instructions personnalisées, elles, sont des préférences globales sur la façon dont Claude travaille avec toi : « poser des questions de clarification avant de commencer », « garder les explications concises ». Elles s’appliquent à tout ce que Claude fait pour toi. Contrairement à elles, un Skill peut contenir beaucoup plus de détails — instructions approfondies, bibliothèques de référence complètes, cadres détaillés qui surchargeraient les instructions personnalisées. Un Skill est aussi spécifique à un type de travail et ne s’active que lorsque c’est pertinent : « lors de la création de modèles financiers, utilise ce cadre de validation » relève du Skill, parce que cela ne s’applique pas à tout.",
      "Les requêtes classiques restent la bonne réponse quand tu as besoin que Claude fasse quelque chose une seule fois : tu expliques ce que tu veux, tu fournis le contexte, tu affines le résultat. C’est parfait pour une tâche ponctuelle ou un travail exploratoire. Avec un Skill, tu n’as plus à téléverser tes documents ni à réexpliquer tes standards à chaque fois, et plusieurs Skills se combinent automatiquement quand un travail demande plusieurs domaines d’expertise, sans que tu aies à préciser chacun d’eux.",
      "Les Skills donnent aussi des résultats d’une qualité difficile à atteindre par la seule formulation de requêtes : bibliothèques de référence complètes, cadres de validation, standards de qualité, méthodologies éprouvées. Cette expertise intégrée produit ce qui demanderait sinon de longues explications et plusieurs allers-retours.",
      "Quand créer un Skill ? Dès que tu as compris comment une tâche doit être réalisée et que tu veux que Claude suive cette approche de façon constante. Quatre situations le justifient. Un, tu as affiné une approche par l’expérience et tu te surprends à l’expliquer encore et encore : mise à jour hebdomadaire d’équipe (succès, blocages, priorités, dans un format qui garde les réunions concentrées), analyse des retours clients (catégoriser, repérer les tendances, faire ressortir les demandes prioritaires), préparation d’appels commerciaux (recherche sur les comptes, résumé des échanges récents, points de discussion), synthèse de recherche (évaluer les sources, extraire les résultats clés, identifier les contradictions, organiser par thème).",
      "Deux, la qualité dépend de supports précis : exemples, modèles, connaissances métier, ressources pour atteindre tes standards. Un Skill de conformité de marque regroupe ainsi logos, codes couleur, polices approuvées et modèles de mise en page ; un Skill de documentation technique s’appuie sur des guides de notation, une terminologie et des modèles de diagrammes ; un Skill de contrats juridiques vérifie la conformité aux conditions standards, valide les exigences réglementaires et applique des bibliothèques de clauses.",
      "Trois, la préparation demande d’assembler plusieurs éléments : même un travail occasionnel demande de rassembler des fichiers ou des outils, d’expliquer comment ils fonctionnent ensemble, de coordonner des exigences. Un Skill de lancement de produit suit ton cadre de messages, génère des contrats depuis tes modèles et crée des tâches dans ton outil de suivi ; un Skill d’analyse de marché combine cadres de recherche, références concurrentielles et contexte réglementaire ; un Skill de présentation au conseil rassemble données financières, indicateurs opérationnels et mises à jour stratégiques.",
      "Quatre, tu veux simplement arrêter de réexpliquer. C’est le signal le plus fréquent : dès que tu nommes le même format, le même ton et le même exemple pour la même tâche une deuxième fois, il est temps de les regrouper dans un Skill.",
      "Côté accès, les Skills sont disponibles dans les forfaits Free, Pro, Max, Ultra, Team et Enterprise, et nécessitent l’activation de « Créer et modifier des fichiers » (exécution de code et création de fichiers), car ils s’exécutent dans l’environnement isolé de Claude. Sur Free, Pro, Max et Ultra, vérifie ce réglage dans les paramètres ; sur Team et Enterprise, un propriétaire de l’organisation contrôle le réglage et les Skills. Un propriétaire peut ouvrir les paramètres de l’organisation, rechercher « Skills » et cliquer sur le premier résultat.",
      "Pour commencer, ajoute un Skill prédéfini. Ensuite, quand tu décris à Claude une tâche qui fait référence au nom ou à la description d’un Skill, Claude le reconnaît et le charge automatiquement. Tu n’as pas besoin d’être technique pour créer les tiens : essaie de créer des Skills avec Claude, en partant d’une tâche bien adaptée que tu lui décris pour qu’il la transforme en Skill correctement structuré.",
      "La description que tu donnes à Claude fait l’essentiel du travail, et trois gestes suffisent. Nomme le format : « trois sections : succès, blocages et priorités, chacune avec au maximum trois puces » donne la structure exacte à remplir. Définis le ton : indique à qui le résultat est destiné et comment il doit se lire, par exemple « direct et factuel, rédigé pour qu’un manager puisse le parcourir rapidement ». Colle un bon exemple : un résultat réel dont tu étais satisfait en dit plus sur ton niveau d’exigence que n’importe quelle description.",
      "Un Skill commence à te faire gagner du temps quand tu l’as testé. Ouvre une nouvelle conversation et demande la tâche comme d’habitude : « rédige la mise à jour d’équipe de cette semaine à partir de ces notes ». Deux vérifications suffisent. Ouvre les étapes suivies par Claude et cherche celle qui charge ton Skill : si elle n’apparaît pas, la tâche ne correspond sans doute pas au nom ou à la description du Skill — ajuste l’un des deux, ou mentionne le Skill par son nom, puis réessaie. Place ensuite le résultat à côté de l’exemple collé dans le Skill : même structure, même registre ? Tout ce que tu corrigerais encore manuellement est une ligne à affiner dans le Skill lui-même.",
      "L’habitude à garder va au-delà des Skills : chaque fois que tu confies un travail important à Claude, nomme le format, le ton et un exemple de bon résultat. Quand tu te surprends à nommer ces trois éléments pour la même tâche une deuxième fois, c’est le signal qu’il faut en faire un Skill.",
    ].join("\n\n"),
    example:
      "« Créez un skill pour ma mise à jour hebdomadaire d’équipe. Le format : trois sections, succès, blocages et priorités, chacune avec au maximum trois puces. Le ton : direct et factuel, rédigé pour que mon manager puisse le parcourir rapidement. Voici un exemple de mise à jour qui a bien fonctionné : [collez-en une dont vous étiez satisfait]. » Trois éléments — format, ton, exemple — et Claude rédige le fichier de Skill.",
    exercise:
      "Tu rédiges chaque semaine, pour ton manager, une synthèse des retours clients de ton équipe support. Rédige le message unique à envoyer à Claude pour qu’il crée le Skill correspondant. Ta demande doit nommer le format (trois sections : tendances, demandes prioritaires, verbatims, avec trois puces maximum par section), préciser le ton attendu et à qui le résultat est destiné, inclure un exemple de bon résultat, et ajouter une contrainte explicite sur ce que le Skill ne doit jamais faire.",
    correction:
      "Crée un skill pour ma synthèse hebdomadaire des retours clients, destinée à mon manager qui la parcourt en deux minutes. Le format : trois sections — tendances, demandes prioritaires, verbatims — avec trois puces maximum par section, chaque puce commençant par le thème concerné. Le ton : direct et factuel, sans adjectif promotionnel, en phrases courtes. Voici un exemple de synthèse qui a bien fonctionné : « Tendances : +12 demandes sur l’export CSV ; temps de réponse perçu en baisse. Demandes prioritaires : filtre par date sur la liste des factures ; message d’erreur explicite à l’import. Verbatims : “je ne trouve pas mes factures de mars” (3 clients). » Le skill ne doit jamais inventer un verbatim ni un chiffre : s’il manque une donnée, il écrit « à compléter » et pose la question.",
    quiz: [
      {
        id: "q1",
        prompt: "Où un Skill est-il disponible ?",
        options: [
          { id: "a", label: "Dans n’importe quelle conversation" },
          { id: "b", label: "Seulement dans son Project" },
          { id: "c", label: "Seulement dans les conversations partagées" },
        ],
        answer: "a",
        explanation:
          "Le cours écrit : tu crées un Skill une seule fois et il est disponible dans n’importe quelle conversation.",
      },
      {
        id: "q2",
        prompt: "Quand un Skill s’active-t-il ?",
        options: [
          { id: "a", label: "Automatiquement, quand tu l’évoques" },
          { id: "b", label: "À chaque nouveau message" },
          { id: "c", label: "Seulement depuis les paramètres du compte" },
        ],
        answer: "a",
        explanation:
          "Un Skill s’active automatiquement quand tu l’évoques, peu importe où tu travailles.",
      },
      {
        id: "q3",
        prompt: "Comment vérifier qu’un Skill s’est chargé ?",
        options: [
          { id: "a", label: "Regarder la liste des connecteurs" },
          { id: "b", label: "Ouvrir les paramètres du compte" },
          { id: "c", label: "Ouvrir les étapes suivies par Claude" },
        ],
        answer: "c",
        explanation:
          "Le cours conseille d’ouvrir les étapes suivies par Claude et de chercher celle qui charge ton Skill.",
      },
    ],
  },
};

export default lessonEntry;

// Contenu éditorial de la leçon 13 (conclusion) du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-13",
    order: 13,
    title: "Et maintenant ?",
    objective:
      "Récapituler ce que tu as appris dans Claude 101 — premiers pas, meilleurs résultats, organisation du travail, extension de la portée — et démarrer sur une tâche réelle avec les ressources pour continuer.",
    lesson: [
      "Tu as terminé Claude 101. Récapitulons ce que tu sais faire, puis regardons où aller ensuite — parce que la seule chose qui compte maintenant, c’est de t’y mettre.",
      "Premiers pas avec Claude. Claude est un assistant IA conçu pour être utile, inoffensif et honnête ; bien plus qu’un chatbot, c’est un partenaire de réflexion pour les tâches complexes. Tu y accèdes via les applications web, de bureau et mobiles, avec des conversations synchronisées sur tous tes appareils. Et une requête efficace pose trois choses : le cadre (le contexte), la tâche (l’action) et les règles (format et style).",
      "Obtenir de meilleurs résultats. L’itération est essentielle : considère les premières réponses comme des points de départ et affine par la conversation. Les difficultés courantes — réponses génériques, mauvais ton, format non respecté — se corrigent en fournissant un contexte plus précis. Et la maîtrise de l’IA repose sur quatre compétences qui se combinent : délégation, description, discernement et démarche responsable.",
      "Organiser ton travail. Les Projets créent des espaces de travail dédiés, avec des connaissances persistantes, des instructions personnalisées et la collaboration en équipe. Les artéfacts — designs, présentations, documents vivants, code, diagrammes, outils interactifs — sont les productions que tu crées avec Claude, enregistrées dans l’onglet Artéfacts pour être reprises et partagées. Les Skills sont des ensembles d’instructions qui enseignent à Claude des flux spécialisés, y compris la création de documents intégrée et les Skills personnalisées que tu écris toi-même.",
      "Étendre la portée de Claude. Les connecteurs le relient à tes outils — Google Workspace, Slack, Notion et bien d’autres — pour qu’il travaille avec tes données réelles. La Recherche intra-entreprise fournit un projet dédié pour chercher dans les sources de connaissances de l’organisation. Recherche, elle, mène des investigations systématiques sur plusieurs sources, qui prendraient des heures manuellement.",
      "Mettre tout en pratique. Claude s’applique à tous les métiers — ventes, marketing, finance, ressources humaines, juridique, recherche — et au-delà de claude.ai, tu peux travailler avec lui via Claude Code, Claude Tag dans Slack, Claude for Microsoft 365 et Claude in Chrome.",
      "Ressources pour continuer. Sur l’IA en général : les cours gratuits « Collaborer avec l’IA » et « Capacités et limites de l’IA », la Galerie de cas d’usage avec ses guides pas à pas, le Centre d’aide Anthropic pour la documentation et le dépannage, et la documentation sur le prompting pour obtenir les meilleurs résultats. Par produit : « Claude Code en action » pour les flux de développement, « Introduction à Claude Cowork » pour les tâches en plusieurs étapes, et le répertoire des connecteurs pour parcourir et brancher tes outils.",
      "Un mot d’encouragement. La chose la plus importante à faire maintenant, c’est de te lancer : les compétences acquises ici s’affinent avec la pratique, et l’intuition sur quand et comment Claude peut t’aider vient de là. Commence simplement — choisis une tâche récurrente de ta semaine, un e-mail à rédiger, des notes de réunion à résumer, un tableur à analyser —, essaie, itère, et regarde ce qui fonctionne pour tes besoins précis.",
      "N’oublie pas que Claude est conçu pour être un collaborateur, pas un remplaçant : les meilleurs résultats arrivent quand tu apportes ton expertise, ton contexte et ton jugement à la conversation. Tu as maintenant les bases ; le reste vient avec la pratique.",
    ].join("\n\n"),
    example:
      "Un plan de départ qui tient en trois gestes : choisis une tâche récurrente (la synthèse des retours clients du vendredi), écris la requête complète — cadre, tâche, règles — puis compare la première réponse à ce que tu produisais à la main. Ce que tu corriges à la main devient la ligne suivante de ta requête, puis, quand tu répètes la même correction une deuxième fois, la matière d’une Skill.",
    exercise:
      "Choisis une tâche récurrente de ta semaine pour commencer avec Claude. Rédige la première demande que tu vas lui envoyer : nomme le destinataire du résultat et l’usage que tu en feras, décris la tâche et ce que tu fournis comme contexte, indique le ton et la forme attendus, et fixe une limite explicite sur ce que Claude ne doit pas inventer. Écris ta demande en trois phrases.",
    correction:
      "Je reprends cette semaine un dossier qui me prend deux heures chaque vendredi : la synthèse des retours clients, destinée à mon équipe support qui prépare le point hebdomadaire de lundi. Traite d’abord ces vingt retours du mois, classe-les par thème et signale les trois plus urgents, sur un ton direct et sans recommandation qui ne s’appuie pas sur un verbatim. Compare ensuite le résultat à la synthèse que j’ai écrite le mois dernier et dis-moi ce qui manque, sans inventer de chiffre ni de citation.",
    quiz: [
      {
        id: "q1",
        prompt: "Quels sont les trois éléments d’une requête efficace ?",
        options: [
          { id: "a", label: "Le modèle, le forfait et le Project" },
          { id: "b", label: "Le cadre, la tâche et les règles" },
          { id: "c", label: "Le ton, la longueur et le format" },
        ],
        answer: "b",
        explanation:
          "Le récapitulatif du cours : une requête efficace pose le cadre, la tâche et les règles.",
      },
      {
        id: "q2",
        prompt: "Quelle ressource pour une question sur les politiques internes ?",
        options: [
          { id: "a", label: "La recherche web rapide" },
          { id: "b", label: "La Recherche intra-entreprise" },
          { id: "c", label: "Recherche" },
        ],
        answer: "b",
        explanation:
          "Le cours indique que la Recherche intra-entreprise sert aux connaissances internes de l’organisation.",
      },
      {
        id: "q3",
        prompt: "Que conseille la leçon pour commencer après le cours ?",
        options: [
          { id: "a", label: "Confier une tâche à fort enjeu sans vérifier" },
          { id: "b", label: "Attendre de tout maîtriser" },
          { id: "c", label: "Choisir une tâche récurrente, essayer, itérer" },
        ],
        answer: "c",
        explanation:
          "Le cours conseille de choisir une tâche récurrente de ta semaine, d’essayer, d’itérer et d’en faire une Skill.",
      },
    ],
  },
};

export default lessonEntry;

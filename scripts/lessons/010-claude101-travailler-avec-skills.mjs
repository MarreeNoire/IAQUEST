// Contenu éditorial de la leçon 7 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-07",
    order: 7,
    title: "Travailler avec les Skills",
    objective:
      "Expliquer ce que sont les Skills et comment Claude les charge, identifier les Skills intégrées d’Anthropic pour la création de documents, activer et gérer ses Skills, et distinguer ce qui relève du Project (les connaissances) de ce qui relève de la Skill (le processus).",
    lesson: [
      "Les Skills sont des dossiers d’instructions, de scripts et de ressources que Claude charge dynamiquement pour améliorer ses performances sur des tâches spécialisées. Vois-les comme des packages d’expertise : elles apprennent à Claude comment accomplir une tâche spécifique de manière reproductible. Là où une requête te donne un résultat une fois, une Skill te garantit le même résultat dix fois.",
      "Tu as déjà vu des Skills à l’œuvre si tu as fait créer par Claude une feuille de calcul Excel, une présentation PowerPoint, un document Word ou un PDF : ces capacités de création de fichiers sont alimentées par des Skills qui travaillent en coulisses. Mais elles vont bien au-delà des documents. Les Skills personnalisées peuvent codifier des flux de travail entiers — une méthodologie d’analyse d’écart trimestrielle, un processus de révision de la voix de marque, une liste de contrôle de conformité — pour que Claude suive les mêmes étapes rigoureuses à chaque fois.",
      "Deux catégories. Les Skills Anthropic sont créées et maintenues par Anthropic : elles incluent les capacités de création de documents pour Excel, Word, PowerPoint et PDF, et Claude les invoque automatiquement quand c’est pertinent — tu n’as rien à faire pour les utiliser. Les Skills personnalisées sont celles que toi ou ton organisation créez pour des flux de travail spécialisés : appliquer les directives de marque aux présentations, structurer les notes de réunion dans un format maison, exécuter votre méthode d’analyse de données.",
      "Activer les Skills. Elles sont disponibles sur tous les forfaits, mais exigent que l’option « Créer et modifier des fichiers » soit activée (certaines versions des paramètres l’appellent « Exécution de code et création de fichiers »), parce qu’elles ont besoin de l’environnement informatique sûr et isolé de Claude pour fonctionner.",
      "Sur le web ou dans l’application de bureau : clique sur ton nom en bas à gauche, puis va dans Paramètres > Capacités et vérifie que « Créer et modifier des fichiers » est activé. Sur Team et Enterprise, tu ne verras pas ce bouton, car un propriétaire de l’organisation le contrôle dans les paramètres de l’organisation — passe à l’étape suivante. Ouvre ensuite tes skills, ou parcours-les pour en trouver une nouvelle : sur certains comptes, elles sont répertoriées avec les plug-ins. Clique sur une skill pour l’ouvrir ; selon la skill, tu peux l’ajouter, l’activer, la désactiver ou la supprimer depuis sa page — et supprimer une skill que tu as créée peut l’effacer définitivement. Sur Enterprise, les propriétaires doivent activer à la fois l’exécution de code et les Skills avant que les membres y accèdent ; sur Team, la fonctionnalité est activée par défaut au niveau de l’organisation.",
      "Tes skills répertorient celles que tu as ajoutées ou téléchargées et celles fournies par ton organisation ; les Skills intégrées d’Anthropic pour Excel, Word, PowerPoint et PDF fonctionnent sans avoir à être ajoutées.",
      "En pratique, tu n’as généralement pas à y penser : Claude choisit la skill en fonction de ta requête. Quatre exemples qui en déclenchent une : « Crée une feuille de calcul Excel suivant les dépenses mensuelles avec des formules pour les totaux » ; « Transforme ce document de notes de réunion en présentation PowerPoint » ; « Génère un rapport PDF résumant ces données » ; « Crée un modèle financier dans Excel avec une analyse de scénarios ».",
      "Quand Claude utilise une Skill, tu le vois mentionné dans sa chaîne de raisonnement pendant qu’il travaille. Le résultat est un fichier téléchargeable, à enregistrer sur ton ordinateur ou directement sur Google Drive. Si Claude Slides et Claude Docs sont activés pour toi, demander une présentation ou un document peut créer un artéfact à la place — un artéfact que tu continues de travailler avec Claude, puis que tu exportes une fois terminé.",
      "Cette même capacité permet à Claude de travailler sur tes fichiers réels, dans un environnement isolé, pour en produire des versions mises à jour : téléverse des présentations, des feuilles de calcul, des contrats — tout .xlsx, .pptx, .docx ou .pdf — et regarde-le créer des présentations, faire des analyses et ajouter des modifications suggérées. Attention à un détail : quand tu téléverses un fichier dans le Chat, Claude crée une nouvelle version plutôt que de modifier ton original sur place. Ces capacités fonctionnent sans accès réseau, mais Claude en a besoin pour télécharger des outils supplémentaires pour certains fichiers.",
      "Côté sécurité, les Skills peuvent inclure du code exécutable, donc utilise-les avec discernement : n’installe des Skills personnalisées que depuis des sources fiables ; les Skills intégrées d’Anthropic sont testées et maintenues par Anthropic ; les Skills personnalisées que tu télécharges ne sont pas visibles par tes collègues tant que tu ne les as pas partagées ; et si tu installes une Skill venant d’une source externe, examine son contenu avant de l’utiliser pour comprendre ce qu’elle fait.",
      "Créer tes propres skills est là que se trouve la vraie puissance. La manière la plus simple est de passer par une conversation avec Claude lui-même : pas besoin d’écrire du code ni de créer des fichiers à la main, Claude gère la structure technique. Quatre étapes. Un : démarre une nouvelle conversation et dis ce que tu veux créer — « Je veux créer une skill pour rédiger des revues trimestrielles d’activité ». Deux : réponds à ses questions sur ton flux de travail — que doit faire la skill, qu’est-ce qui constitue un bon résultat pour ce type de travail, peux-tu donner des exemples de situations où tu l’utiliserais.",
      "Trois : téléverse des documents de référence si tu en as — modèles, guides de style, ressources de marque, exemples de travaux dont tu es fier, qui aident tous Claude à comprendre exactement ce que tu recherches. Quatre : enregistre ta skill — Claude génère un fichier contenant la skill correctement structurée, et le bouton d’enregistrement sur ce fichier l’ajoute à ta liste. À partir de ce moment, Claude l’invoque automatiquement dès que la tâche est pertinente, sans déclenchement manuel. Tu peux l’améliorer par itération : demande une modification, puis clique sur « Mettre à jour » sur la nouvelle version. Si tu ne vois pas ta skill, télécharge le fichier créé par Claude et ajoute-le toi-même depuis tes skills, via « Ajouter ».",
      "Skills contre Projets — la question revient souvent, puisque les deux donnent du contexte. La réponse tient en une phrase : les Projets stockent les connaissances, les Skills exécutent des tâches. Les Projets sont des centres de connaissances : ils contiennent les documents de référence dont Claude a besoin pour comprendre ton travail — spécifications, notes de réunion, documents de recherche — et Claude s’y appuie au fil de toutes les conversations du projet. Les Skills sont des mécanismes procéduraux : elles codifient comment exécuter une tâche — les étapes, l’ordre des opérations, la méthodologie à suivre chaque fois.",
      "Les deux se complètent : une skill peut faire référence à des connaissances stockées dans un projet — ta skill de préparation d’appel client pourrait puiser dans les profils clients téléversés dans la base de connaissances d’un projet. Le projet fournit le quoi, la skill fournit le comment. En résumé, côté persistance : les connaissances du projet sont disponibles dans toutes les conversations du projet, tandis que les instructions d’une skill s’appliquent au moment où elle est invoquée.",
    ].join("\n\n"),
    example:
      "Une demande comme « Crée un modèle financier dans Excel avec une analyse de scénarios » réveille en coulisses la Skill Anthropic de création de tableurs : Claude annonce dans son raisonnement qu’il l’utilise, puis te rend un fichier téléchargeable. Rien à installer. À l’inverse, une Skill personnalisée pour « revue trimestrielle d’activité » se crée en conversation : tu décris le flux, tu réponds aux questions, tu téléverses un exemple de revue réussie, et Claude génère le fichier de skill à enregistrer — ensuite invoqué automatiquement.",
    exercise:
      "Tu veux créer une Skill personnalisée pour rédiger la revue trimestrielle d’activité de ton équipe. Rédige le message à envoyer à Claude pour la créer : décris la tâche que la skill doit accomplir, nomme le destinataire du résultat et son usage, précise l’ordre des étapes attendu, indique le ton et la forme, et fixe une limite explicite en cas de donnée manquante. Écris ta réponse en quatre phrases.",
    correction:
      "Je veux créer une skill qui rédige la revue trimestrielle d’activité de mon équipe support, destinée à nos trois responsables de service et à la direction, qui s’en servent pour arbitrer les priorités du trimestre suivant. La skill doit d’abord partir des chiffres du trimestre, ensuite retenir trois faits marquants et deux points de vigilance, puis proposer une action concrète pour chacun. Structure la revue en quatre sections — résultats, faits marquants, points de vigilance, actions — avec un titre par section et trois puces maximum sous chacune, sur un ton direct et factuel. Si une donnée manque, écris « à compléter » et pose-moi la question au lieu de l’estimer, et n’invente jamais un chiffre.",
    quiz: [
      {
        id: "q1",
        prompt: "Qui crée et maintient les Skills Anthropic ?",
        options: [
          { id: "a", label: "Ton organisation" },
          { id: "b", label: "Toi, dans chaque Project" },
          { id: "c", label: "Anthropic" },
        ],
        answer: "c",
        explanation:
          "Le cours écrit : les Skills Anthropic sont créées et maintenues par Anthropic.",
      },
      {
        id: "q2",
        prompt: "Quelle option faut-il activer pour utiliser les Skills ?",
        options: [
          { id: "a", label: "Le partage externe" },
          { id: "b", label: "« Créer et modifier des fichiers »" },
          { id: "c", label: "La recherche web" },
        ],
        answer: "b",
        explanation:
          "Les Skills exigent que l’option « Créer et modifier des fichiers » soit activée, car elles ont besoin de l’environnement isolé.",
      },
      {
        id: "q3",
        prompt: "Comment la leçon résume-t-elle Projets et Skills ?",
        options: [
          { id: "a", label: "Le projet fournit le quoi, la skill le comment" },
          { id: "b", label: "Le projet fournit le comment, la skill le quoi" },
          { id: "c", label: "Les deux stockent des connaissances" },
        ],
        answer: "a",
        explanation:
          "Le cours conclut : le projet fournit le quoi, la skill fournit le comment.",
      },
    ],
  },
};

export default lessonEntry;

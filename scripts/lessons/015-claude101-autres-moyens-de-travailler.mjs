// Contenu éditorial de la leçon 12 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-12",
    order: 12,
    title: "Autres moyens de travailler avec Claude",
    objective:
      "Comprendre quand utiliser Claude Code, Claude Tag, Claude Design, Claude for Microsoft 365 et Claude in Chrome, et choisir l’outil adapté à l’endroit où le travail se fait réellement.",
    lesson: [
      "Chacun des outils de cette leçon étend Claude à un environnement précis : le terminal, Slack, le canevas de design, les documents Office, le navigateur. La compétence n’est pas de tous les connaître, mais de reconnaître l’endroit où ton travail se trouve et l’outil qui y vit.",
      "Claude Code, dans le terminal ou ton IDE. Il est fait pour toi si tu veux créer des fonctionnalités en décrivant ton besoin en langage clair et laisser Claude écrire le code, exécuter les tests et créer les commits ; déboguer en collant des messages d’erreur et en laissant Claude analyser la base de code pour identifier et corriger ; naviguer dans une base que tu ne connais pas et poser des questions sur la façon dont ses parties fonctionnent ensemble ; automatiser des tâches fastidieuses comme corriger les erreurs de lint, résoudre des conflits de fusion ou rédiger des notes de version ; ou simplement rester dans ton terminal, à côté de ton IDE et de tes outils, plutôt que de passer à une interface séparée.",
      "Claude Tag, dans Slack. Il sert à rédiger des réponses, résumer de longs fils ou décomposer des discussions complexes sans quitter Slack ; à préparer des réunions en rassemblant les conversations pertinentes et les documents partagés de l’espace de travail ; à comprendre les projets en cours d’une nouvelle équipe en parcourant l’historique des canaux ; à confier des tâches de codage directement depuis un rapport de bug ou une discussion sur une fonctionnalité — il suffit de taguer Claude, qui peut lancer une session Claude Code en utilisant le contexte environnant ; et à obtenir rapidement des réponses sur des tendances du secteur, des concepts techniques ou des informations sur l’entreprise.",
      "Claude Design transforme des idées en interfaces fonctionnelles. Décris ce que tu veux en langage clair, ou pars d’une esquisse ou d’une capture d’écran, et Claude crée un prototype interactif sous forme d’artéfact que tu modifies directement, partages avec l’équipe, ou confies à Claude Code pour qu’il le construise. Il fonctionne dans toute conversation avec Claude et dans l’onglet Artefacts, et dispose aussi d’un espace dédié sur claude.ai/design.",
      "Quand l’utiliser : pour passer d’un brief écrit, d’une esquisse ou d’une capture de référence à un prototype d’interface sans écrire de code ; pour explorer des orientations de design et comparer rapidement plusieurs variantes ; pour itérer sur la mise en page, le texte ou les interactions sans toucher au balisage — sur le canevas, par commentaire ou en le demandant ; et pour obtenir un prototype qui utilise le système de design de ton équipe, afin que ce que tu transmets corresponde à ce que l’ingénierie construira. Disponibilité : dans les conversations sur tous les forfaits, y compris Free ; sur Team un administrateur peut le désactiver, sur Enterprise il le gère dans Paramètres de l’organisation > Artefacts, et l’espace autonome claude.ai/design a ses propres paramètres.",
      "Claude for Microsoft 365 s’installe en panneau latéral dans Excel, PowerPoint, Word et Outlook : tu écris, modifies et restructures directement dans le document déjà ouvert, en gardant ton modèle et ton style de marque, et le contexte circule d’une application à l’autre.",
      "Dans Excel, il sert quand tu travailles sur un classeur complexe à plusieurs onglets et veux comprendre des formules ou des flux de calcul entre les feuilles ; quand tu dois mettre à jour des hypothèses ou des données d’entrée dans tout le modèle en préservant les dépendances entre formules ; quand tu débogues des erreurs comme #REF!, #VALUE! ou des références circulaires et veux en retrouver l’origine ; quand tu crées de nouvelles feuilles ou remplis un modèle existant en conservant une structure de formules correcte ; et quand tu as besoin de tableaux croisés dynamiques ou de graphiques pour visualiser tes données.",
      "Dans PowerPoint, il transforme un plan, un document ou des notes en première version de présentation sans construire chaque diapositive à la main ; il réécrit ou resserre le texte des diapositives — puces plus courtes, notes de l’orateur, ton ajusté à un public ; il aide à réorganiser des sections, à diviser une diapositive dense ou à fusionner celles qui se chevauchent ; il applique une mise en forme cohérente à l’ensemble — titres, styles de puces, mises en page ; et il propose des choix visuels, comme la mise en page ou le type de graphique qui exprime le mieux ton idée.",
      "Dans Word, il transforme un plan ou des notes sommaires en brouillon structuré dans le modèle de ton équipe ; il révise une section sans que tu quittes le document ; il t’aide à traiter les commentaires des relecteurs et les modifications suivies directement dans le document ; et il s’appuie sur tes sources connectées pour que les affirmations du brouillon puissent être retracées jusqu’à leur origine. Dans Outlook, il trie ta boîte, rédige des réponses tenant compte des fils liés et de ton calendrier, et transforme une longue chaîne d’e-mails en résumé clair ou en liste d’étapes suivantes — il s’installe depuis sa fiche sur Microsoft AppSource.",
      "Claude in Chrome, en panneau latéral du navigateur : il résume des articles, des articles de recherche ou des pages pendant ta navigation ; aide à rédiger des réponses et à gérer la boîte de réception ; automatise des formulaires répétitifs ; teste des fonctionnalités ou parcours des flux en plusieurs étapes sans cliquer à chaque étape ; et conserve le contexte quand tu passes d’un onglet ou d’une tâche à l’autre, ce qui le rend utile pour récupérer de l’information depuis des outils internes spécialisés, un CRM ou des tableaux de bord.",
      "Une remarque importante sur Claude in Chrome : il est disponible sur tous les forfaits payants (Pro, Max, Ultra, Team, Enterprise) mais pas sur Free. Sur Team et Enterprise, les administrateurs peuvent l’activer ou le désactiver pour l’organisation et limiter les sites accessibles. Anthropic recommande de l’utiliser pour des tâches à faible risque sur des sites de confiance : la fréquence des demandes de confirmation dépend du mode d’autorisation choisi, et si tu ignores toutes les approbations, il ne s’arrête plus pour demander. Certains types de sites à haut risque restent inaccessibles.",
      "Récapitulatif, outil par outil. Claude.ai pour les tâches générales — recherche, rédaction, analyse, création de fichiers — sur web, bureau et mobile. Claude Code pour le développement, la navigation dans une base de code et les flux git, dans le terminal, l’IDE ou le navigateur. Claude Cowork pour les tâches complexes en plusieurs étapes — briefs de recherche, création de documents, organisation de fichiers, analyse de données — sur bureau, plus web et mobile selon le forfait. Claude Tag pour la collaboration d’équipe et les réponses rapides en contexte, dans Slack. Claude Design pour les prototypes et l’exploration de design, dans toute conversation et sur claude.ai/design. Claude for Microsoft 365 pour l’édition directe et le transfert de contexte entre documents, dans les panneaux latéraux d’Excel, PowerPoint, Word et Outlook. Claude in Chrome pour la recherche web, les e-mails et l’automatisation du navigateur, en panneau latéral de Chrome.",
    ].join("\n\n"),
    example:
      "Un rapport de bug arrive dans Slack. Tu tagues Claude dans le fil : il rassemble le contexte, puis lance une session Claude Code pour proposer un correctif — tu n’as pas quitté la conversation. Le même travail commencé dans Excel ressemblerait à : « pourquoi cette cellule renvoie #REF! alors que la feuille Source existe ? » dans le panneau latéral, sur le classeur ouvert. Même intelligence, deux endroits différents : c’est tout ce que cette leçon demande de repérer.",
    exercise:
      "Tu dois livrer vendredi un guide d’intégration pour les nouveaux collaborateurs, rédigé dans Word. Rédige la demande à envoyer à Claude dans le panneau latéral de Word : nomme le destinataire du document et son usage, précise ce que le brouillon doit contenir et sur quelles sources connectées il doit s’appuyer, indique le ton et la forme attendus, et fixe une limite explicite sur ce que Claude ne doit pas inventer. Écris ta demande en quatre phrases.",
    correction:
      "Je dois livrer vendredi le guide d’intégration des nouveaux collaborateurs, destiné aux personnes qui arrivent en poste sans connaître nos outils internes et qui doivent être autonomes au bout de deux semaines. En t’appuyant sur les documents du dossier Onboarding et sur les échanges récents du canal #integration, rédige dans Word un premier brouillon structuré avec notre modèle : accueil, accès aux outils, premières semaines, contacts utiles. Garde un ton accueillant et direct, en phrases courtes, sans jargon interne ni acronymes non expliqués. Laisse un commentaire sur chaque point où une information manque dans les sources, et n’invente ni nom de personne, ni procédure, ni délai.",
    quiz: [
      {
        id: "q1",
        prompt: "Dans Excel, quel problème la leçon cite-t-elle ?",
        options: [
          { id: "a", label: "Les tableaux croisés dynamiques manquants" },
          { id: "b", label: "Les erreurs #REF! et les références circulaires" },
          { id: "c", label: "Les fichiers PDF protégés" },
        ],
        answer: "b",
        explanation:
          "Le cours cite le débogage des erreurs comme #REF!, #VALUE! et des références circulaires.",
      },
      {
        id: "q2",
        prompt: "Sur quels forfaits Claude in Chrome est-il disponible ?",
        options: [
          { id: "a", label: "Sur tous les forfaits, Free compris" },
          { id: "b", label: "Sur les forfaits payants, pas sur Free" },
          { id: "c", label: "Uniquement sur Free" },
        ],
        answer: "b",
        explanation:
          "Le cours précise : disponible sur tous les forfaits payants, mais pas sur Free.",
      },
      {
        id: "q3",
        prompt: "Que peut faire Claude Tag depuis Slack ?",
        options: [
          { id: "a", label: "Résumer un fil et lancer une session Claude Code" },
          { id: "b", label: "Créer un classeur Excel" },
          { id: "c", label: "Modifier un prototype Design" },
        ],
        answer: "a",
        explanation:
          "Le cours cite le résumé de fils et le lancement d’une session Claude Code depuis un rapport de bug.",
      },
    ],
  },
};

export default lessonEntry;

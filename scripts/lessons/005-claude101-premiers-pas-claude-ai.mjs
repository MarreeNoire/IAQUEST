// Contenu éditorial de la leçon 2 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-02",
    order: 2,
    title: "Premiers pas avec Claude.ai",
    objective:
      "Démarrer une nouvelle conversation dans Claude.ai, rédiger une requête efficace en posant le cadre, la tâche et les règles, importer des fichiers et des images pour donner du contexte, puis affiner la réponse par des messages de suivi.",
    lesson: [
      "Imagine la scène : tu es face à une page blanche, aux prises avec un projet vaste et complexe, sans savoir par où commencer. Et si tu avais un partenaire capable de t’aider à le décomposer ? Claude est un collaborateur puissant et intelligent qui amplifie tes capacités dans tous tes travaux ; il apporte l’intelligence de l’IA, mais c’est toi qui apportes le contexte et l’expertise qui donnent du sens au travail.",
      "Commence par la barre latérale. Tu y trouves des icônes pour créer de nouvelles conversations et reprendre d’anciennes. Tu y trouves aussi les Projets, où tu organises tes conversations avec un contexte persistant et des instructions personnalisées, et les Artefacts, qui transforment des idées en applications, outils ou contenus partageables. Quel que soit ton objectif, l’interface te donne un point de départ pour l’atteindre.",
      "Toutes les interactions avec Claude commencent par une requête, et ces requêtes, combinées à d’autres éléments de contexte, influencent sa réponse. La meilleure approche est celle que tu adopterais avec un collègue : naturelle, concise et conversationnelle. Pas besoin d’une syntaxe spéciale ni de formules magiques — mais un bon prompt n’est pas non plus une phrase lancée au hasard.",
      "Avant ta prochaine conversation, retiens trois gestes. Premièrement, poser le cadre : quel est ton rôle, quels sont tes objectifs, y a-t-il un contexte sur ton travail que Claude devrait connaître ? Deuxièmement, définir la tâche : quelle action veux-tu que Claude entreprenne — rédiger, analyser, construire ? Troisièmement, préciser les règles : quel style ou quel ton attends-tu, et as-tu des exemples à joindre pour montrer ce que tu recherches ?",
      "Voici un exemple qui assemble les trois. Le cadre : « Je suis responsable marketing dans une startup de streaming indépendante, et nous préparons une présentation destinée à des investisseurs pour une levée de fonds en Série A. » La tâche : « Peux-tu faire des recherches sur l’état actuel du marché du streaming de films indépendants et identifier les tendances clés, le positionnement des concurrents et les opportunités de croissance ? » Les règles : « Utilise des recherches web actuelles avec citations et structure le tout sous la forme d’un rapport professionnel de 5 pages maximum, comprenant un résumé exécutif, une analyse du marché, un panorama concurrentiel et des opportunités de croissance. » Tu obtiens ainsi un document exploitable plutôt qu’un paragraphe générique.",
      "Ce cadre est adapté du modèle des 4D pour la maîtrise de l’IA, développé par le professeur Rick Dakan (Ringling College of Art and Design) et le professeur Joseph Feller (University College Cork). Ce modèle identifie quatre compétences fondamentales — délégation, description, discernement et démarche responsable — qui rendent la collaboration avec l’IA efficace, efficiente, éthique et sûre.",
      "Une fois ta requête de base posée, l’étape décisive consiste à ajouter ton contexte spécifique pour que la réponse soit réellement adaptée à tes besoins. Quand tu téléverses des documents pertinents dans une conversation, Claude en tient compte : documents d’entreprise, fichiers de projet, recherches de fond. Considère cela comme un raccourci qui lui permet de comprendre tes besoins sans que tu aies à tout réexpliquer. Claude traite et produit de nombreux types de fichiers : PDF, CSV, documents, et bien d’autres.",
      "Il analyse aussi bien le texte que les éléments visuels des PDF et des documents — images, graphiques, illustrations — avec les formats d’image courants comme PNG et JPEG. Quatre usages pratiques : importer un document et demander les points clés, partager une image et demander une description ou une analyse, joindre une feuille de calcul et demander les tendances, importer du code et demander une explication ou une chasse aux bugs. Une fois importé, le fichier apparaît comme une pièce jointe et Claude en analyse automatiquement le contenu ; tu peux ensuite l’interroger dessus.",
      "Dans le menu de recherche et d’outils, tu peux donner à Claude accès à davantage d’outils, et il les mobilisera selon les besoins : activer la recherche web pour obtenir des données de marché actuelles, ou puiser dans des sources connectées comme Google Drive pour accéder à des informations en temps réel. Ces options changent les informations auxquelles Claude a accès ; d’autres réglages changent la façon dont il répond.",
      "Tu peux notamment choisir le modèle le plus adapté à ta tâche. Le modèle sélectionné apparaît sous ton champ de saisie : clique sur son nom pour en choisir un autre. Changer de modèle crée une nouvelle conversation. Claude Opus est le modèle à plus grande échelle, doté de capacités de raisonnement hybride, à réserver à tes tâches les plus complexes — une analyse financière en plusieurs étapes, par exemple. Claude Sonnet est le meilleur choix au quotidien et le modèle par défaut recommandé : des capacités sophistiquées avec un bon rapport coût-efficacité. C’est le bon outil pour la bonne tâche, et tu peux toujours en changer.",
      "Le mode de réflexion étendue est précieux pour les analyses complexes, mais il augmente la latence et n’est pas nécessaire pour les questions simples du quotidien. Pour aller vite sur une tâche simple, commence avec Sonnet et laisse la réflexion étendue désactivée ; si tu as besoin de davantage de soutien, change de modèle ou active-la. Avec Sonnet, Claude peut aussi mener des investigations systématiques sous plusieurs angles : il décompose automatiquement les questions complexes et explore des centaines de sources pour produire des rapports complets et cités en cinq à 45 minutes, pendant que tu te concentres sur d’autres tâches à forte valeur ajoutée.",
      "Puis vient la réponse. Mais la vraie puissance de Claude se révèle dans une communication continue et fréquente, pas dans des requêtes ponctuelles : les conversations sont conçues pour être itératives. Enchaîner des requêtes courtes et ciblées crée un dialogue naturel dans lequel tu orientes la conversation en fonction de ce que Claude vient de répondre, et plus tu interagis, mieux il comprend ton style et tes préférences pour la suite.",
      "Si la première réponse ne correspond pas tout à fait, tu as trois options. Poser des questions de suivi : « Pouvez-vous développer le deuxième point ? », « C’est utile, mais pouvez-vous le rendre plus concis ? » Donner ton avis : « C’est bien, mais le ton est trop formel. Pouvez-vous le rendre plus naturel ? » Réorienter, voire recommencer : « En fait, je parlais de X, pas de Y. Laissez-moi clarifier… » et, dans le pire des cas, repartir d’une nouvelle conversation pour actualiser complètement le contexte. Tu peux aussi cliquer sur l’icône en forme de crayon au-dessus de l’un de tes messages pour le modifier et le renvoyer — utile pour affiner une demande plutôt que d’ajouter un message.",
      "Deux fonctionnalités font travailler Claude pour toi au fil du temps. La Mémoire enregistre automatiquement les éléments de contexte clés — ton rôle, tes préférences, tes décisions passées, ton style de travail — pour que tu n’aies pas à te répéter à chaque nouvelle conversation : dis-lui que tu travailles dans le marketing d’une entreprise B2B, et il s’en souviendra. Elle s’active ou se désactive dans les Paramètres, sous « Générer la mémoire à partir des conversations », où tu peux aussi consulter, modifier ou supprimer ce dont Claude se souvient ; elle se synchronise sur tous tes appareils, et sur Team et Enterprise, l’organisation peut la désactiver par défaut. Les Skills, eux, sont des ensembles d’instructions réutilisables qui apprennent à Claude comment aborder des tâches et des flux de travail précis — ton style d’écriture, tes formats de sortie, tes processus, l’expertise à appliquer — et Claude les applique automatiquement quand ils sont pertinents. La leçon consacrée aux Skills montre comment les activer et les créer.",
      "Une astuce avant de continuer : si tu veux que Claude tienne compte de préférences dans chaque réponse, clique sur ton nom ou tes initiales en bas à gauche, choisis Paramètres, puis cherche « Instructions ». Ce que tu y écris s’applique à toutes tes conversations. Sur un navigateur mobile, ouvre le menu en haut à gauche pour trouver ton nom, puis l’onglet « Votre Claude » — les Paramètres mobiles n’ont pas de champ de recherche.",
      "Mets-le en pratique maintenant : ouvre une conversation et essaie une requête réelle, même courte. La leçon suivante montre comment donner des directives à Claude — ajuster son ton, son format et son approche pour qu’ils correspondent exactement à tes besoins.",
    ].join("\n\n"),
    example:
      "« Je suis responsable marketing dans une startup de streaming indépendante, et nous préparons une présentation destinée à des investisseurs pour une levée de fonds en Série A » (cadre). « Fais des recherches sur l’état du marché du streaming de films indépendants et identifie les tendances clés, le positionnement des concurrents et les opportunités de croissance » (tâche). « Utilise des recherches web actuelles avec citations et structure le tout comme un rapport professionnel de 5 pages maximum, avec résumé exécutif, analyse du marché, panorama concurrentiel et opportunités » (règles). Trois blocs, une seule requête, et un résultat directement utilisable.",
    exercise:
      "Tu prépares une présentation destinée à des investisseurs pour la levée de fonds de ta jeune entreprise de logiciel. Rédige la requête à envoyer à Claude pour obtenir le rapport de marché qui alimentera cette présentation : pose le cadre en nommant ton rôle, le destinataire du rapport et l’enjeu, définis la tâche, précise le ton et le format attendus, puis fixe une limite explicite sur ce que Claude ne doit pas faire. Écris ta requête en quatre phrases.",
    correction:
      "Je suis responsable marketing dans une startup de logiciel de gestion de chantier et je prépare la présentation destinée aux investisseurs de notre levée de fonds, dont le destinataire final est un comité d’investissement qui ne connaît pas notre marché. Peux-tu analyser l’état du marché des logiciels de gestion de chantier pour les PME du bâtiment et identifier les tendances clés, le positionnement des concurrents et les opportunités de croissance, à partir de recherches web actuelles et citées ? Présente le résultat comme un rapport professionnel de cinq pages maximum, avec un résumé exécutif, une analyse du marché, un panorama concurrentiel et des opportunités, sur un ton direct et factuel. N’invente aucun chiffre : si une donnée manque, indique la source à consulter au lieu de l’estimer.",
    quiz: [
      {
        id: "q1",
        prompt: "Quels sont les trois gestes d’une bonne requête ?",
        options: [
          { id: "a", label: "Poser le cadre, définir la tâche, préciser les règles" },
          { id: "b", label: "Choisir un modèle, activer la recherche, joindre un PDF" },
          { id: "c", label: "Écrire court, en anglais, sans exemple" },
        ],
        answer: "a",
        explanation:
          "Le cours retient trois gestes : poser le cadre, définir la tâche et préciser les règles.",
      },
      {
        id: "q2",
        prompt: "Que crée un changement de modèle ?",
        options: [
          { id: "a", label: "Un nouveau Projet" },
          { id: "b", label: "Une nouvelle conversation" },
          { id: "c", label: "Une copie de la conversation en cours" },
        ],
        answer: "b",
        explanation:
          "Le cours précise : changer de modèle crée une nouvelle conversation.",
      },
      {
        id: "q3",
        prompt: "Pour une analyse financière en plusieurs étapes, quel modèle la leçon conseille-t-elle ?",
        options: [
          { id: "a", label: "Claude Sonnet" },
          { id: "b", label: "Le modèle le plus rapide" },
          { id: "c", label: "Claude Opus" },
        ],
        answer: "c",
        explanation:
          "Claude Opus est présenté comme le modèle à réserver aux tâches les plus complexes, comme une analyse financière en plusieurs étapes.",
      },
    ],
  },
};

export default lessonEntry;

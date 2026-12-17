// Contenu éditorial de la leçon 6 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-06",
    order: 6,
    title: "Créer avec les Artefacts",
    objective:
      "Expliquer ce que sont les artéfacts et où vivent les résultats produits, créer designs, présentations et documents vivants, les modifier directement, par commentaire ou par la conversation, puis les partager en contrôlant qui peut les voir et les modifier.",
    lesson: [
      "Les artéfacts sont les résultats que tu crées avec Claude : un document, une présentation, un design, un tableau de bord, un prototype. Plutôt qu’un long bloc de code ou de texte noyé dans le chat, tu vois la chose réelle prendre forme dans une fenêtre dédiée à côté de la conversation, prête à être utilisée et affinée.",
      "Claude crée un artéfact quand tu demandes quelque chose qui se suffit à lui-même — quelque chose que tu voudras modifier, réutiliser ou partager plutôt que lire une fois. Si tu veux être sûr d’en obtenir un, dis-le simplement : « Crée ceci comme un artéfact ». Un artéfact n’est pas lié à la conversation qui l’a créé : tout ce que tu produis est enregistré dans l’onglet Artéfacts, où tu peux revenir, continuer à modifier et partager. La conversation est l’endroit où tu crées ; l’onglet Artéfacts, l’endroit où vivent tes résultats.",
      "Claude dispose d’une méthode dédiée pour chacun des livrables de travail les plus courants. Claude Design crée des contenus visuels — pages d’atterrissage, documents d’une page, maquettes de produits, prototypes d’interface. Tu peux importer ton système de design pour que les brouillons reviennent à l’image de ta marque, et modifier directement sur le canevas : faire glisser, redimensionner et aligner n’importe quel élément.",
      "Claude Slides crée des présentations. Partage les notes, le rapport ou la conversation que tu as déjà, et Claude structure, rédige et met en page chaque diapositive. Tu modifies directement n’importe quelle diapositive, tu ajoutes tes propres images et tu présentes sans quitter Claude — ou tu exportes vers PowerPoint, Google Slides ou PDF quand tu es prêt.",
      "Claude Docs crée des documents vivants : des pages en texte enrichi que tu rédiges avec Claude. Il rédige sous tes yeux, pose des questions de clarification et explique ses choix dans des commentaires. Toi et tes collègues modifiez le même document en même temps, les changements s’enregistrent au fur et à mesure, et Claude peut extraire des données de tes outils connectés pour créer graphiques et diagrammes directement dans la page — un instantané, pas un flux en direct ; demande-lui de l’actualiser quand tu veux les derniers chiffres. Export vers Google Docs ou .docx à tout moment.",
      "Ces trois outils fonctionnent ensemble dans une même conversation, et tu peux demander à passer de l’un à l’autre : « transforme ce document en présentation » ou « fais un document d’une page à partir de cette présentation ». Claude Design, Claude Slides et Claude Docs sont disponibles sur tous les forfaits, y compris Free. Sur Team, un administrateur peut les désactiver ; sur Enterprise, il les gère dans Paramètres de l’organisation > Artefacts — c’est lui aussi qui contrôle si les artéfacts sont activés pour ton organisation.",
      "Tout ne nécessite pas ces trois outils. Demande un graphique des chiffres de ton équipe, un organigramme du processus d’intégration, une page interactive ou du code fonctionnel, et Claude le crée comme artéfact directement dans la conversation — sur tous les forfaits, y compris Free.",
      "Ne confonds pas les artéfacts avec la création de fichiers, qui produit des documents Word, des feuilles de calcul Excel, des présentations PowerPoint et des PDF téléchargeables. La différence pratique : un artéfact s’ouvre et se met à jour directement dans Claude et se partage par lien, tandis que la création de fichiers te remet un fichier à télécharger et à ouvrir dans d’autres applications.",
      "Créer un artéfact est aussi simple qu’une conversation. Décris ce que tu veux dans n’importe quelle conversation, ou pars de l’onglet Artéfacts, où tu choisis un design, une présentation ou un document avant de décrire ton besoin. Quatre demandes typiques : « Transforme ces notes de réunion en une présentation de cinq diapositives pour ma réunion d’équipe » ; « Rédige un brief de projet d’une page pour la refonte de l’intégration, sous forme de document que je peux partager avec l’équipe » ; « Conçois une page d’atterrissage pour une application de productivité avec une section d’accroche et une liste de fonctionnalités » ; « Crée un quiz interactif qui me teste sur les vingt mots de vocabulaire de cette liste ».",
      "Une fois l’artéfact affiché, tu peux le copier ou le télécharger — et continuer, puisque tout reste modifiable. Quoi que tu demandes, Claude utilise le contexte dont il dispose déjà : les fichiers partagés, la conversation en cours, les connaissances du projet et tes outils connectés. Si vous venez de travailler sur une analyse, la présentation part de cette réflexion plutôt que de repartir de zéro.",
      "Trois façons de modifier un artéfact, à combiner librement. Modifier directement : tape dans un document, change une diapositive, fais glisser et redimensionne des éléments sur un canevas — tes modifications et celles de Claude coexistent côte à côte. Commenter pour Claude : laisse un commentaire sur l’élément, la diapositive ou le passage exact, et il y apporte la modification ; dans un document, mentionne Claude avec @ et il répond en expliquant ce qu’il a changé et pourquoi. Demander simplement : continue à discuter et Claude effectue la passe suivante, en montrant chaque modification.",
      "Corriger une faute de frappe ou déplacer légèrement un logo toi-même t’évite de décrire la modification et d’attendre une réécriture. Tu peux aussi modifier un document, une présentation ou un design depuis l’application mobile Claude ; pour changer les personnes avec qui c’est partagé, passe par la version de bureau ou web.",
      "Côté partage : tes artéfacts sont privés jusqu’à ce que tu les partages. Pour les designs, présentations et documents, ajoute des personnes par nom ou e-mail et choisis ce que chacune peut faire — consulter, commenter ou modifier (les documents proposent consultation et modification) — ou partage un lien avec tout le monde dans ton organisation. Toute personne avec qui tu partages a besoin d’un compte Claude pour ouvrir l’artéfact.",
      "Sur Pro et Max, tu choisis entre garder un artéfact pour toi ou le partager avec toute personne disposant du lien — et seul l’artéfact est partagé, ta conversation reste privée. Sur Team et Enterprise, les liens restent à l’intérieur de ton organisation par défaut ; le partage externe devient possible seulement après qu’un propriétaire ou un propriétaire principal a activé le partage externe dans Paramètres de l’organisation > Artefacts.",
      "Quand le travail doit sortir de Claude, exporte-le : une présentation vers .pptx, Google Slides ou .pdf ; un design vers .pptx, .pdf ou .html ; un document vers Google Docs ou .docx.",
      "Cinq conseils pour finir. Demande le livrable, pas seulement le contenu : « résume nos résultats du T3 » donne une réponse dans le chat, « transforme nos résultats du T3 en un document d’une page pour l’équipe de direction » donne un artéfact partageable. Sois précis : « crée un suivi de budget mensuel où je saisis mes dépenses par catégorie, vois une répartition en graphique circulaire et reçois un avertissement quand je dépasse mon budget » vaut mieux que « crée un suivi de budget ». Décris l’utilisateur final — un organigramme pour les nouveaux employés n’est pas un organigramme pour l’équipe d’ingénierie. Appuie-toi sur le travail déjà fait : les meilleurs artéfacts arrivent à la fin d’une conversation, quand Claude comprend déjà le problème. Et pense à demander l’actualisation des données d’un graphique quand tu veux les derniers chiffres.",
    ].join("\n\n"),
    example:
      "« Transforme ces notes de réunion en une présentation de cinq diapositives pour ma réunion d’équipe » donne des diapositives modifiables, que tu peux présenter ou exporter. La même demande formulée « résume ces notes » donne un paragraphe dans le chat : utile une fois, mais ni modifiable, ni partageable, ni réutilisable. De la même manière, « crée un quiz interactif sur ces vingt mots de vocabulaire » produit un outil utilisable immédiatement, là où « donne-moi vingt questions » produit une liste à recopier.",
    exercise:
      "Tu veux un artéfact à partir des résultats trimestriels de ton équipe support. Rédige la demande à envoyer à Claude : précise le livrable attendu, nomme le destinataire et l’usage qu’il en fera, décris ce qu’il doit contenir, indique le ton et la forme, et fixe une limite explicite sur ce que Claude ne doit pas inventer. Écris ta demande en cinq phrases.",
    correction:
      "Je veux un document d’une page présentant les résultats du T3 de notre équipe support, destiné au comité de direction qui décidera des budgets du trimestre suivant. À partir des chiffres du dossier Partagé et des retours clients joints, fais ressortir trois enseignements et un graphique simple de l’évolution du volume de tickets. Rédige-le sur un ton direct et factuel, avec un titre par enseignement et deux puces maximum sous chacun. Ajoute en en-tête la mention « chiffres arrêtés au 30 septembre » et laisse un bloc vide pour ma conclusion. N’invente aucune donnée, et signale explicitement les chiffres que je dois vérifier avant diffusion.",
    quiz: [
      {
        id: "q1",
        prompt: "Où sont enregistrés les artéfacts ?",
        options: [
          { id: "a", label: "Dans le dossier Téléchargements" },
          { id: "b", label: "Dans l’onglet Artéfacts" },
          { id: "c", label: "Dans la conversation qui les a créés" },
        ],
        answer: "b",
        explanation:
          "Le cours écrit : tout ce que tu produis est enregistré dans l’onglet Artéfacts.",
      },
      {
        id: "q2",
        prompt: "Que distingue un artéfact de la création de fichiers ?",
        options: [
          { id: "a", label: "L’artéfact ne peut pas être exporté" },
          { id: "b", label: "La création de fichiers est réservée aux forfaits payants" },
          { id: "c", label: "L’artéfact se met à jour dans Claude et se partage par lien" },
        ],
        answer: "c",
        explanation:
          "Le cours oppose les deux : un artéfact s’ouvre et se met à jour dans Claude et se partage par lien ; la création de fichiers remet un fichier à télécharger.",
      },
      {
        id: "q3",
        prompt: "Sur Team, un lien de partage d’artéfact reste…",
        options: [
          { id: "a", label: "À l’intérieur de l’organisation par défaut" },
          { id: "b", label: "Public par défaut" },
          { id: "c", label: "Réservé aux administrateurs" },
        ],
        answer: "a",
        explanation:
          "Sur Team et Enterprise, les liens restent à l’intérieur de ton organisation par défaut.",
      },
    ],
  },
};

export default lessonEntry;

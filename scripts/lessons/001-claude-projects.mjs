// Contenu éditorial de la leçon 1 du parcours « Projects avec Claude ».
// Le parcours est identifié par son slug, la leçon par son sourceId : réimporter
// ce fichier met à jour la leçon sans créer de doublon.
const lessonEntry = {
  territory: {
    slug: "projects-claude",
    title: "Maîtriser les Projects de Claude",
    description: "Organise ton contexte une fois pour toutes : instructions, fichiers et conversations réunis dans un même Project.",
    outcome: "Configurer un Project réutilisable, y déposer les bonnes connaissances et régler qui peut le voir.",
    duration: "20 min",
    order: 1,
  },
  lesson: {
    sourceId: "iamode-projects-01",
    order: 1,
    title: "Introduction aux Projects avec Claude",
    objective:
      "Créer un Project, y enregistrer des instructions et des fichiers réutilisables, choisir sa visibilité et comprendre les trois niveaux d’autorisation.",
    lesson: [
      "Un Project est un espace de travail qui rassemble les instructions, les fichiers et les conversations d’un même sujet. Tout ce que tu y déposes une fois est réutilisé dans les conversations du Project : tu n’as plus à réexpliquer ton contexte à chaque message.",
      "Commençons par créer ton premier projet en trois étapes. Clique sur Nouveau projet et donne-lui un nom. Décris ensuite ton projet et ce que tu espères accomplir : « J’aimerais créer des directives de marque pour rédiger une série d’articles de blog sur des études de cas pour mon entreprise de fleurs. » Puis clique sur Créer le projet.",
      "À droite du titre du projet, plusieurs éléments de menu te permettent de mettre le projet en favori pour y accéder plus vite, de modifier ses détails, ou de l’archiver ou le supprimer. C’est aussi là que tu fournis à Claude les instructions et les informations pertinentes pour les conversations du projet ; elles fonctionnent conjointement avec tes préférences utilisateur et le style sélectionné.",
      "Choisis la visibilité du projet : « privé » pour un usage personnel, ou « public » pour la collaboration en équipe. Clique ensuite sur Instructions pour définir comment Claude doit répondre : ton, niveau d’expertise, style de réponse et résultats souhaités, ou simplement plus de contexte sur ce que tu cherches à accomplir. Pour des directives de marque, par exemple, explique le raisonnement et mets en avant le ton et l’application de la marque. Clique sur Enregistrer les instructions : elles s’appliquent à toutes les conversations du projet.",
      "Le menu des fichiers se trouve sur le côté droit de la page principale du projet. Tout ce que tu téléverses dans cet espace est disponible dans toutes les conversations du projet. Clique sur le bouton plus pour ajouter du contenu : fichiers PDF, documents, CSV, fichiers texte, ou une connexion à Google Drive. Claude peut alors référencer instantanément ce contenu et l’utiliser comme contexte. Si tu prépares de nouvelles directives de marque pour un client, tu peux par exemple téléverser ses supports existants : Claude s’y référera dans sa réponse.",
      "Le contexte n’est pas partagé entre deux conversations du projet, sauf si les informations sont ajoutées à la base de connaissances du projet. Parfois, ces connaissances approchent la limite de la fenêtre de contexte : Claude active alors automatiquement le mode RAG pour étendre la capacité du projet.",
      "Une fois le projet configuré, tu peux démarrer des conversations avec Claude à l’intérieur du Project, et rendre une conversation publique pour que tes coéquipiers consultent ton travail et s’appuient dessus.",
      "Trois niveaux d’autorisation décident qui peut faire quoi. « Peut consulter » : voir le contenu, accéder aux connaissances et discuter, sans rien modifier — un accès en lecture seule avec droit de discussion. « Peut modifier » : collaboration complète, avec la possibilité de changer les instructions, de mettre à jour les connaissances et de gérer les membres. Les créateurs du projet contrôlent tout et décident qui voit le projet : partage avec des personnes précises, ou projet privé rendu visible à toute l’organisation. De bonnes autorisations sécurisent le projet tout en permettant une collaboration fluide.",
      "Côté collaboration, l’onglet Partagé avec moi regroupe les projets que d’autres t’ont partagés, et tu reçois un e-mail lorsqu’un projet est partagé avec toi. Les créateurs ajustent les autorisations ou retirent l’accès selon les besoins. Plusieurs membres peuvent ajouter des documents, créer des conversations et travailler ensemble dans le même environnement.",
      "Il reste un usage à connaître : quand tu dois utiliser du contenu sans l’ajouter à la base de connaissances, téléverse-le simplement pendant la conversation. Il restera séparé des connaissances du projet, ce qui est parfait pour partager un contexte ou un exemple ponctuel.",
      "Quelques exemples de projets : lancer un nouveau produit (rassembler les informations, explorer des idées, suivre la conception d’une gourde écologique) ; concevoir un cours éducatif (organiser le matériel, faire expliquer des concepts complexes, améliorer le contenu par itérations) ; suivre et planifier ses finances personnelles (analyser les habitudes de dépenses, aider aux calculs) ; ou gérer une rénovation de cuisine (centraliser les informations, explorer des idées de design, suivre le budget et les décisions). Tâches professionnelles, objectifs personnels ou travail collaboratif : les Projects servent à organiser l’information, générer des idées et rationaliser le processus de travail.",
    ].join("\n\n"),
    example:
      "« J’aimerais créer des directives de marque pour rédiger une série d’articles de blog sur des études de cas pour mon entreprise de fleurs. » Cette description suffit à créer le Project ; les instructions, elles, préciseront le ton, le niveau du lecteur et le format des réponses.",
    exercise:
      "Tu accompagnes une équipe de trois personnes qui rédigent des fiches produits pour une marque de cosmétiques naturels. Rédige les instructions à coller dans le Project « Fiches produits » pour que toutes les conversations produisent des fiches homogènes. Ta réponse doit préciser le ton attendu, le niveau d’expertise du lecteur, le format de la réponse (trois puces, puis un paragraphe de deux phrases) et au moins une chose que Claude ne doit jamais faire.",
    correction:
      "Tu rédiges pour des clientes non expertes en cosmétique : explique chaque actif avec des mots simples, sans jargon chimique inutile. Ton chaleureux et précis, sans superlatif publicitaire ni promesse de résultat. Pour chaque fiche, réponds en trois puces (bénéfice, texture, précaution d’usage), puis un paragraphe de deux phrases qui replace le produit dans une routine. Appuie-toi uniquement sur les actifs et les certificats présents dans la base de connaissances du projet : n’invente jamais une certification, un label ni un résultat clinique. Si une information manque, pose une question avant de rédiger plutôt que de la compléter toi-même.",
    quiz: [
      {
        id: "q1",
        prompt: "Que rassemble un Project ?",
        options: [
          { id: "a", label: "Les instructions, les fichiers et les conversations d’un même sujet" },
          { id: "b", label: "Une seule conversation" },
          { id: "c", label: "Seulement des fichiers PDF" },
        ],
        answer: "a",
        explanation:
          "Le cours le dit dès la première phrase : un Project rassemble les instructions, les fichiers et les conversations d’un même sujet.",
      },
      {
        id: "q2",
        prompt: "Un fichier téléversé dans un Project est disponible…",
        options: [
          { id: "a", label: "Dans toutes les conversations du Project" },
          { id: "b", label: "Dans une seule conversation" },
          { id: "c", label: "Seulement pour le créateur" },
        ],
        answer: "a",
        explanation:
          "Tout ce que tu téléverses dans cet espace est disponible dans toutes les conversations du projet.",
      },
      {
        id: "q3",
        prompt: "Que peut faire un membre « Peut consulter » ?",
        options: [
          { id: "a", label: "Modifier les instructions" },
          { id: "b", label: "Gérer les membres" },
          { id: "c", label: "Voir le contenu, accéder aux connaissances et discuter, sans rien modifier" },
        ],
        answer: "c",
        explanation:
          "Le cours décrit « Peut consulter » comme un accès en lecture seule avec droit de discussion.",
      },
    ],
  },
};

export default lessonEntry;

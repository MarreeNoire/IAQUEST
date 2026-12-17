// Contenu éditorial de la leçon 5 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-05",
    order: 5,
    title: "Introduction aux Projets",
    objective:
      "Expliquer ce que sont les Projets et quand les utiliser, créer un projet avec un nom, une description et des paramètres de visibilité, constituer sa base de connaissances, rédiger des instructions de projet efficaces et savoir partager un projet avec des coéquipiers.",
    lesson: [
      "Les Projets sont des environnements autonomes : chacun a son propre historique de conversation, sa base de connaissances et ses paramètres. Là où une conversation classique repart de zéro à chaque fois, un projet accumule — et tout ce que tu y déposes sert à nouveau dans chaque discussion que tu ouvres à l’intérieur. Considère-les comme des espaces de travail dédiés à un flux de travail précis, et non comme des dossiers de rangement.",
      "Trois éléments font la valeur d’un projet. Les connaissances du projet : tu téléverses les documents pertinents une fois, et chaque conversation les prend automatiquement en compte aux côtés de ta requête — plus besoin de retéléverser les mêmes fichiers. Les instructions de projet : elles orientent le comportement de Claude dans toutes les conversations du projet — ton, niveau d’expertise, style de réponse, perspective sectorielle. Et la collaboration, pour les forfaits Claude for Work : plusieurs personnes travaillent à partir du même contexte, des mêmes instructions et des mêmes connaissances.",
      "Quand créer un projet ? Quand tu travailles sur quelque chose de continu, pas sur une question ponctuelle. Trois signaux : tu as des documents de référence que tu utilises régulièrement (notes de réunion, résultats d’enquêtes, rapports, données historiques) ; tu as des exigences constantes sur la façon dont Claude doit répondre (toujours un langage formel, toujours citer les sources, toujours suivre notre modèle) ; ou plusieurs personnes doivent travailler à partir de la même base.",
      "Créer un projet prend quelques minutes, en trois étapes. Étape 1, configurer : survole la barre latérale gauche et clique sur « Projets », puis sur « + Nouveau projet » ; donne un nom descriptif — « Campagne marketing T4 », « Documentation produit » — et une brève description de ce sur quoi tu travailles. Claude ne voit pas directement cette description, mais elle aide les humains à comprendre l’objectif. Choisis enfin la visibilité : privé pour un usage personnel, ou partagé avec ton organisation sur Claude for Work. À droite du titre, tu retrouves les actions du projet : le mettre en favori, modifier ses détails, l’archiver ou le supprimer.",
      "Étape 2, ajouter les instructions du projet. Clique sur « Ajouter » ou « + » à côté de « Instructions » pour ouvrir le panneau, puis clique sur « Enregistrer les instructions » : elles s’appliqueront à chaque conversation du projet, en complément de tes préférences utilisateur. De bonnes instructions couvrent généralement quatre choses : le contexte du travail (« ce projet sert à créer du contenu marketing pour notre produit logiciel B2B »), des instructions de processus (« réfléchis d’abord à une structure de blog qui séduira cette audience, puis rédige le brouillon »), des préférences de ton et de style (« un ton professionnel mais conversationnel, en évitant le jargon ») et des exigences spécifiques (« inclus toujours un appel à l’action à la fin du texte marketing »).",
      "Ces instructions peuvent aussi automatiser un flux de travail : « quand je téléverse une transcription de réunion, crée un résumé structuré en utilisant ce modèle ». Considère-les comme une façon de programmer le comportement de Claude pour ce projet — avec un bénéfice secondaire : expliquer le raisonnement d’une directive de marque, et pas seulement le ton, aide Claude à l’appliquer correctement hors des cas prévus.",
      "Étape 3, constituer la base de connaissances. Elle se trouve sur le côté droit de la page principale du projet, sous « Contexte » ou « Fichiers ». Clique sur « Ajouter » ou « + » pour téléverser : PDF, DOCX, CSV, TXT, HTML et bien d’autres. Tu peux aussi ajouter des fichiers Google Drive depuis ce menu une fois Drive connecté, et uniquement dans les projets privés ; sur Team et Enterprise, un propriétaire doit d’abord l’activer.",
      "Que téléverser ? Des documents de référence (directives de marque, guides de style, modèles), des documents de contexte (rapports de recherche, notes de réunion, documents d’exigences), des exemples de travaux que tu veux voir imiter, et de la documentation ou des spécifications techniques. Une astuce qui compte plus qu’elle n’en a l’air : donne des noms descriptifs à tes fichiers, parce que Claude s’appuie sur les noms pour comprendre et récupérer la bonne information — « Directives-de-marque-T4-2024.pdf » vaut mieux que « document1.pdf ».",
      "Un point qui surprend souvent : le contexte n’est pas partagé entre deux conversations distinctes d’un même projet, sauf si l’information est ajoutée à la base de connaissances. Ce que tu as dit dans une conversation n’existe que là. Et si tu as besoin d’un contenu sans l’ajouter à la base, téléverse-le simplement pendant la conversation : il reste séparé des connaissances du projet, ce qui est parfait pour partager un exemple sans encombrer la base.",
      "Que se passe-t-il quand la base de connaissances devient énorme ? Les projets s’adaptent automatiquement grâce à la génération augmentée par récupération (RAG). Quand les connaissances approchent la limite de la fenêtre de contexte, Claude cesse de tout charger en une fois et recherche dans les fichiers du projet, en ne récupérant que ce qui est pertinent pour ta question — sans que tu aies à indiquer quel fichier consulter. Cela augmente la capacité du projet jusqu’à 10 fois tout en maintenant la qualité des réponses. Tu verras peut-être un indicateur visuel quand le mode RAG s’active ; l’expérience reste la même : tu téléverses, tu discutes, tu obtiens des réponses contextualisées.",
      "Une fois le projet configuré, chaque conversation ouverte à l’intérieur a automatiquement accès à la base de connaissances et suit les instructions du projet, et tu peux rendre une conversation publique pour que tes coéquipiers consultent ton travail et s’appuient dessus.",
      "Sur les forfaits Claude for Work (Team et Enterprise), la collaboration ajoute trois niveaux de permission. « Peut consulter » : voir le contenu, accéder aux connaissances et discuter, sans rien modifier — un accès en lecture seule avec droit de discussion. « Peut modifier » : un pouvoir de collaboration complet — modifier les instructions, mettre à jour les connaissances, gérer les autres membres, contribuer activement. Propriétaire : les créateurs contrôlent tout, y compris qui voit le projet ; ils le partagent avec des personnes précises ou le rendent visible à toute l’organisation.",
      "Pour partager : ouvre le projet, clique sur « Partager » à droite du nom, ajoute des membres par nom ou e-mail, ou colle une liste d’adresses pour un partage en masse — le projet apparaîtra alors dans leur onglet « Partagé avec moi ». Tu peux aussi partager avec « Tout le monde chez [ton organisation] », ce qui le rend visible dans l’onglet « Organisation ». Les membres reçoivent une notification par e-mail, et le propriétaire peut modifier les autorisations ou révoquer l’accès à tout moment.",
      "Quelques exemples pour s’inspirer. Un lancement produit T4 : spécifications, analyse concurrentielle et notes de brainstorming sur le message, pour que Claude garde tout ce contexte à l’esprit dans chaque ébauche. Un support à la recherche : analyse concurrentielle, données de recherche utilisateur et retours clients centralisés, pour synthétiser des sources et garder des recommandations cohérentes. Un centre de comptes clients : directives de marque, livrables passés et historique des échanges, avec des instructions pour adopter le ton du client. Un espace de planification d’événements : contrats de lieu, biographies d’intervenants, données des participants. Un générateur de descriptions de poste : descriptions passées, chartes d’équipe et documents de demande d’effectifs. Et, côté personnel, un suivi de finances ou une rénovation de cuisine fonctionnent exactement de la même façon.",
      "Cinq bonnes pratiques pour finir. Commence de manière ciblée, puis élargis : un cas d’usage précis plutôt qu’un projet fourre-tout — tu ajouteras du contenu au fur et à mesure. Maintiens la base à jour : des documents obsolètes produisent des réponses obsolètes. Rédige des instructions claires, parce que des instructions vagues donnent des résultats incohérents. Donne des noms descriptifs à tes documents et regroupe les fichiers liés dans le même projet, ce qui aide Claude à établir des liens entre eux. Enfin, référence les documents par leur nom dans tes questions — « d’après notre rapport du T3, quelles étaient les principales préoccupations des clients ? » — pour cibler la recherche.",
    ].join("\n\n"),
    example:
      "Instructions d’un projet « Campagne marketing T4 » : « Ce projet sert à créer du contenu marketing pour notre produit logiciel B2B. Réfléchis d’abord à une structure d’article qui séduira cette audience, puis rédige le brouillon. Utilise un ton professionnel mais conversationnel et évite le jargon autant que possible. Inclus toujours un appel à l’action à la fin du texte marketing. » Quatre éléments : contexte du travail, processus, ton et style, exigence spécifique. Ces instructions s’appliquent ensuite automatiquement à toutes les conversations du projet, sans que tu les répètes.",
    exercise:
      "Tu crées un projet « Campagne marketing T4 » pour ton logiciel de gestion de chantier. Rédige ses instructions de projet : rappelle le contexte du travail et le destinataire des contenus produits, décris le déroulé que Claude doit suivre avant de rédiger, indique le ton et le style attendus, et fixe une limite explicite de longueur ou de vocabulaire. Écris ces instructions en quatre phrases.",
    correction:
      "Ce projet rassemble les contenus marketing de notre logiciel de gestion de chantier, destinés aux responsables de PME du bâtiment qui découvrent l’outil et n’ont aucune culture technique. Avant de rédiger, propose une structure d’article adaptée à ce lectorat, attends ma validation, puis écris le brouillon dans l’ordre validé. Utilise un ton professionnel mais conversationnel, en phrases courtes, et explique chaque fonctionnalité par un cas d’usage concret plutôt que par ses caractéristiques. Reste sous 800 mots par article, sans jargon technique non défini, et termine toujours par un appel à l’action.",
    quiz: [
      {
        id: "q1",
        prompt: "Quels éléments un projet a-t-il en propre ?",
        options: [
          { id: "a", label: "Une seule conversation" },
          { id: "b", label: "Un historique, une base de connaissances et des paramètres" },
          { id: "c", label: "Un modèle différent de Claude" },
        ],
        answer: "b",
        explanation:
          "Le cours ouvre sur cette phrase : chaque projet a son propre historique de conversation, sa base de connaissances et ses paramètres.",
      },
      {
        id: "q2",
        prompt: "Quand la base de connaissances approche la limite, que fait Claude ?",
        options: [
          { id: "a", label: "Il supprime les anciens fichiers" },
          { id: "b", label: "Il refuse les nouveaux fichiers" },
          { id: "c", label: "Il passe en RAG et ne récupère que ce qui est pertinent" },
        ],
        answer: "c",
        explanation:
          "Le cours décrit le mode RAG : Claude recherche dans les fichiers et ne récupère que ce qui est pertinent.",
      },
      {
        id: "q3",
        prompt: "Que couvrent de bonnes instructions de projet ?",
        options: [
          { id: "a", label: "Contexte du travail, processus, ton et style, exigences" },
          { id: "b", label: "La liste des connecteurs" },
          { id: "c", label: "Le choix du modèle et du forfait" },
        ],
        answer: "a",
        explanation:
          "Le cours énumère quatre éléments : contexte, processus, préférences de ton et de style, exigences spécifiques.",
      },
    ],
  },
};

export default lessonEntry;

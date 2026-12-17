// Contenu éditorial de la leçon 9 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-09",
    order: 9,
    title: "Recherche intra-entreprise",
    objective:
      "Expliquer ce qu’est la Recherche intra-entreprise et les questions auxquelles elle répond, décrire le processus de configuration côté Owner puis côté utilisateur, et comprendre comment la sécurité et les autorisations protègent les données de l’organisation.",
    lesson: [
      "La Recherche intra-entreprise ajoute une option dédiée « Demander à {nom de ton organisation} » dans ta barre latérale. Elle est conçue pour trouver et synthétiser les connaissances disséminées dans les outils et les sources de données de l’entreprise : considère-la comme un Project préconfiguré pour toute l’organisation. Une fois tes outils de travail connectés, tu peux t’y lancer directement pour obtenir des réponses contextualisées.",
      "La nuance avec les connecteurs utilisés dans une conversation classique compte : la Recherche intra-entreprise est spécialement conçue pour la collecte d’informations, avec des instructions personnalisées configurées par l’équipe Anthropic. Tu ne lui demandes pas de rédiger un livrable, tu lui demandes de trouver et d’assembler ce que l’organisation sait déjà.",
      "Elle est disponible avec les forfaits Team et Enterprise, et un Owner doit la configurer avant que les membres puissent l’utiliser. Si tu es sur Free, Pro, Max ou Ultra, tu peux passer cette leçon : tout ce qui suit décrit une fonctionnalité d’organisation.",
      "À quoi elle sert. Elle est particulièrement utile pour les questions qui portent sur plusieurs sources ou qui demandent de synthétiser des informations dispersées dans toute l’organisation. Cinq familles de questions reviennent.",
      "Se mettre à jour : « Que s’est-il passé hier pendant mon absence ? », « Résume les principales mises à jour de l’entreprise de la semaine dernière », « Quels sont les blocages actuels sur le projet Platform ? ». Politiques et processus : « Quelle est notre politique de télétravail ? », « Comment soumettre une note de frais ? », « Quelle est la procédure pour demander un congé ? ». Recherche et analyse : « Quelles sont les principales raisons invoquées par les clients pour choisir nos concurrents ? », « Résume les discussions sur la feuille de route produit du T4 », « Trouve des informations sur notre processus d’intégration des clients ».",
      "Intégration des nouveaux membres : « Comment fonctionne notre système d’authentification ? », « À qui dois-je m’adresser pour apprendre à utiliser le système de facturation ? », « Quels outils l’équipe d’ingénierie utilise-t-elle pour le déploiement ? ». Suivi des performances et des projets : « Trouve les discussions et les documents liés à la campagne marketing », « Quelles décisions clés ont été prises lors des réunions de direction de la semaine dernière ? », « Résume les contributions de l’équipe à l’initiative Infrastructure ».",
      "Quand tu poses une question, Claude cherche dans tous tes outils connectés — documents SharePoint, conversations Slack, fils Gmail, fichiers Google Drive — et synthétise en une réponse unifiée. Il cite toujours ses sources, ce qui te permet de retrouver le contexte complet et de vérifier ce qui a été affirmé.",
      "La configuration se fait en deux temps : un Owner la configure pour l’organisation, puis chaque utilisateur s’authentifie avec son compte personnel. Côté Owner, le projet est activé par défaut pour toutes les organisations Team et Enterprise, mais la configuration initiale reste à faire avant l’ouverture aux membres.",
      "Côté Owner, concrètement : clique sur « Demander à {nom de votre organisation} » dans la barre latérale gauche (l’entrée peut afficher « Demander à votre organisation »), puis sur « Configurer pour votre organisation » — ou sur « Désactiver » pour couper la fonctionnalité. Connecte les outils de l’organisation : un connecteur pour les Documents (Google Drive ou SharePoint) et un pour la Messagerie (Slack ou Microsoft Teams) sont requis, l’e-mail étant recommandé mais facultatif. Clique sur « + Ajouter » pour tout autre outil dont l’équipe a besoin, personnalise le nom du projet — il s’affichera comme « Demander à [Nom] » chez chacun — ajoute une description, puis clique sur « Terminer la configuration ». Le projet devient alors accessible à tous les membres.",
      "Côté utilisateur, une fois la configuration faite : tu vois le projet « Demander à {nom de l’organisation} » épinglé dans ta barre latérale. Clique dessus, suis le parcours d’intégration guidé pour te connecter aux services recommandés, authentifie-toi auprès de chaque service où tu veux chercher (Slack, Google, Microsoft 365…), puis pose tes questions sur les connaissances de l’organisation. Plus tu actives de connecteurs, plus les résultats sont complets ; tu peux en ajouter plus tard en cliquant sur « Connecter » dans la section Instructions du projet.",
      "C’est beaucoup de données — est-ce sûr ? En bref, oui. La Recherche intra-entreprise n’affiche que ce à quoi tu es déjà autorisé dans l’outil connecté d’origine : connecter un service ne t’ouvre pas des documents auxquels tu n’avais pas accès. De plus, tes conversations restent privées, et tes données connectées ne sont ni indexées ni stockées séparément.",
    ].join("\n\n"),
    example:
      "« À qui dois-je m’adresser pour apprendre à utiliser le système de facturation ? » est une question typique : la réponse est probablement éclatée entre un fil Slack, un document d’accueil dans Drive et un ancien e-mail. La Recherche intra-entreprise interroge les trois, produit une réponse unifiée et cite chaque source — là où une conversation classique t’aurait obligé à ouvrir les trois outils et à recoller les morceaux toi-même.",
    exercise:
      "Une nouvelle personne rejoint ton équipe lundi. Rédige la question à poser à la Recherche intra-entreprise pour qu’elle produise une réponse vraiment utile : précise à qui la réponse est destinée et à quoi elle servira, nomme les sources à interroger et ce que tu attends de chacune, indique le ton et la forme attendus avec les sources citées, et fixe une limite explicite sur ce qui doit être signalé plutôt que deviné. Écris ta question en quatre phrases.",
    correction:
      "Une nouvelle chargée de clientèle arrive lundi dans mon équipe et doit pouvoir répondre seule aux questions de facturation ; je prépare pour elle une fiche d’accueil. Cherche dans Slack, Google Drive et SharePoint comment fonctionne notre système de facturation, à qui s’adresser pour chaque type de demande et quels outils l’équipe utilise au quotidien. Synthétise la réponse sur un ton pédagogique et direct, en trois sections — qui fait quoi, où trouver les documents, premières actions de la semaine — avec deux puces maximum par section. Cite la source de chaque information et, si une information manque ou se contredit d’une source à l’autre, signale-le au lieu de trancher.",
    quiz: [
      {
        id: "q1",
        prompt: "À quoi la leçon compare-t-elle la Recherche intra-entreprise ?",
        options: [
          { id: "a", label: "À un Project préconfiguré pour toute l’organisation" },
          { id: "b", label: "À un connecteur unique" },
          { id: "c", label: "À un moteur de recherche web" },
        ],
        answer: "a",
        explanation:
          "Le cours dit : considère-la comme un Project préconfiguré pour toute l’organisation.",
      },
      {
        id: "q2",
        prompt: "Quels connecteurs sont requis pour sa configuration ?",
        options: [
          { id: "a", label: "L’e-mail uniquement" },
          { id: "b", label: "Documents et messagerie" },
          { id: "c", label: "Réseaux sociaux et CRM" },
        ],
        answer: "b",
        explanation:
          "Un connecteur pour les Documents et un pour la Messagerie sont requis, l’e-mail étant recommandé mais facultatif.",
      },
      {
        id: "q3",
        prompt: "Quelles données la Recherche intra-entreprise affiche-t-elle ?",
        options: [
          { id: "a", label: "Tout le contenu de l’organisation" },
          { id: "b", label: "Celles auxquelles tu es déjà autorisé" },
          { id: "c", label: "Uniquement tes fichiers téléversés" },
        ],
        answer: "b",
        explanation:
          "Le cours précise qu’elle n’affiche que ce à quoi tu es déjà autorisé dans l’outil d’origine.",
      },
    ],
  },
};

export default lessonEntry;

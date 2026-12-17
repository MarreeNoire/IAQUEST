// Contenu éditorial de la leçon 11 du module `claude-101`.
const lessonEntry = {
  territory: {
    slug: "claude-101",
  },
  lesson: {
    sourceId: "iamode-claude101-11",
    order: 11,
    title: "Claude en action : cas d’usage par métier",
    objective:
      "Décrire deux ou trois cas d’usage de Claude.ai que tu peux essayer immédiatement dans ton métier, et savoir où trouver d’autres cas d’usage pour continuer à explorer.",
    lesson: [
      "Quel que soit ton métier, Claude peut t’aider à optimiser ton travail. Cette leçon rassemble des cas d’usage pratiques organisés par métier, pour que tu voies comment tout ce que tu as appris s’applique à ton contexte professionnel. Chaque cas renvoie à un guide détaillé dans la Galerie de cas d’usage, avec des instructions pas à pas.",
      "Utilisation professionnelle générale — ces cas valent pour de nombreux métiers et secteurs. Générer des rapports d’avancement de projet, pour tenir tes parties prenantes informées avec des mises à jour claires et cohérentes. Analyser les tendances dans les retours utilisateurs, pour extraire des enseignements des commentaires clients et des réponses aux enquêtes. Intégrer tes directives de marque dans une Skill, pour créer une compétence réutilisable qui applique les standards de ta marque sans que tu les répètes.",
      "Ventes : construire une bibliothèque de fiches concurrentielles, pour donner à l’équipe des ressources de veille qui l’aident à remporter des contrats ; préparer tes rendez-vous commerciaux, en recherchant les informations sur tes prospects et en organisant tes arguments avant les réunions importantes ; créer des rapports commerciaux, en transformant les données de ton pipeline en documents clairs et exploitables.",
      "Marketing : analyser la performance des campagnes, pour extraire des enseignements des métriques et affiner la stratégie ; adapter tes contenus aux différentes plateformes, en déclinant efficacement un même contenu pour plusieurs canaux et audiences.",
      "Finance : construire des modèles financiers et affiner tes projections avec l’aide de Claude ; rédiger des notes d’investissement, en structurant et rédigeant tes analyses plus efficacement ; comprendre et enrichir un tableur hérité, pour décrypter des fichiers complexes et y ajouter de nouvelles fonctionnalités sans repartir de zéro.",
      "Ressources humaines : créer des guides d’intégration pour les nouveaux collaborateurs, avec des supports d’onboarding complets et adaptés aux différents postes. Juridique : suivre les chronologies de discovery et analyser les tendances, en organisant la chronologie d’un dossier et en identifiant les éléments clés dans les documents. Recherche : planifier une revue de littérature, en structurant ton approche des sources académiques, et vérifier les statistiques à partir des données brutes, en contrôlant tes calculs et tes analyses.",
      "Ces exemples ne sont qu’un point de départ. La Galerie de cas d’usage rassemble la collection complète, avec des guides pas à pas : parcours-la en cherchant ton métier ou la tâche qui te coûte le plus de temps, et adapte la requête proposée à ton contexte plutôt que de la copier telle quelle.",
      "Une remarque de méthode pour finir : les cas d’usage qui fonctionnent le mieux ne sont pas les plus ambitieux, mais ceux qui correspondent à une tâche que tu répètes et dont tu connais déjà le bon résultat — c’est exactement le terrain d’une évaluation simple, comme on l’a vu plus tôt.",
    ].join("\n\n"),
    example:
      "Un cas d’usage général à essayer tout de suite : « Voici les commentaires clients des trois derniers mois ; identifie les trois tendances principales, avec pour chacune un verbatim représentatif et le nombre de clients concernés. » Un cas marketing : « Voici les métriques de mes deux dernières campagnes ; compare la performance par segment et propose deux ajustements pour la suivante. » Dans les deux cas, le livrable est nommé, le périmètre est borné, et le résultat est vérifiable.",
    exercise:
      "Choisis un cas d’usage de cette leçon qui correspond à ton métier. Rédige la première requête que tu enverrais à Claude : nomme le destinataire du résultat et son usage, précise les données ou le contexte que tu fournis et ce que tu attends en retour, indique le ton et la forme attendus, et fixe une limite explicite sur ce que Claude ne doit pas inventer. Écris ta requête en trois phrases.",
    correction:
      "Je suis responsable marketing dans une PME de trente personnes et je dois comprendre pourquoi nos deux dernières campagnes d’e-mail ont moins converti ; la destinataire de la synthèse est ma responsable produit, qui doit trancher avant le comité de lancement de jeudi. Voici les métriques exportées des deux campagnes : analyse la performance par segment et par objet, puis identifie les deux causes les plus probables de la baisse. Rédige une synthèse de cinq puces maximum, sur un ton direct et factuel, sans recommandation inventée ni conclusion qui ne s’appuie pas sur les chiffres fournis.",
    quiz: [
      {
        id: "q1",
        prompt: "Quel cas la leçon classe dans le marketing ?",
        options: [
          { id: "a", label: "Analyser la performance des campagnes" },
          { id: "b", label: "Construire des modèles financiers" },
          { id: "c", label: "Suivre les chronologies de discovery" },
        ],
        answer: "a",
        explanation:
          "Dans la partie Marketing, le cours cite l’analyse de la performance des campagnes pour affiner la stratégie.",
      },
      {
        id: "q2",
        prompt: "Où trouver les guides pas à pas ?",
        options: [
          { id: "a", label: "Dans les paramètres d’organisation" },
          { id: "b", label: "Dans la Galerie de cas d’usage" },
          { id: "c", label: "Dans l’onglet Artéfacts" },
        ],
        answer: "b",
        explanation:
          "Le cours renvoie à la Galerie de cas d’usage, avec des instructions pas à pas.",
      },
      {
        id: "q3",
        prompt: "Quel cas général s’appuie sur une Skill ?",
        options: [
          { id: "a", label: "Préparer un rendez-vous commercial" },
          { id: "b", label: "Intégrer tes directives de marque dans une Skill" },
          { id: "c", label: "Générer un rapport d’avancement" },
        ],
        answer: "b",
        explanation:
          "Parmi les cas généraux, le cours cite l’intégration des directives de marque dans une Skill réutilisable.",
      },
    ],
  },
};

export default lessonEntry;

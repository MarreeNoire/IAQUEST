export const demo = {
  resources: { coins: 1280, wood: 640, stone: 420, provisions: 950 },
  activeQuest: { title: "Le premier courrier", description: "Rédige une relance à partir d’une situation concrète.", reward: 40, progress: 0, stepsTotal: 1 },
  challenge: {
    objective: "Écris trois lignes pour relancer poliment un client qui n’a pas encore payé.",
    weakPrompt: "écris un mail de relance",
    improvedPrompt: "Écris à un client qui n’a pas réglé sa facture de mars. Garde un ton poli et ferme, trois lignes maximum. Signe Awa et tutoie-le.",
    weakScore: 48,
    improvedScore: 91
  },
  player: { points: 240, level: "Novice", streak: 3, badges: 1 },
  badges: [
    { title: "Premier duel gagné", state: "Exemple de badge obtenu" },
    { title: "Détecter une réponse inventée", state: "À débloquer" },
    { title: "Ajouter un exemple à un prompt", state: "À débloquer" },
    { title: "Garder une série de sept jours", state: "À débloquer" },
    { title: "Repérer un biais dans une réponse", state: "À débloquer" }
  ],
  duel: {
    label: "Un duel d’exemple",
    code: "PQ7K2",
    entries: [
      { name: "Mina · exemple", prompt: "Résume ce texte.", response: "Le résumé ne dit pas à qui il s’adresse ni ce qu’il faut retenir.", score: 42 },
      { name: "Awa · exemple", prompt: "Résume pour une élève de seconde, en quatre points.", response: "Le résumé tient en quatre points et s’adresse au bon public.", score: 87 }
    ]
  },
  leaderboard: [
    { rank: 1, player: "Exemple A", points: 760, streak: 6 },
    { rank: 2, player: "Exemple B", points: 620, streak: 4 },
    { rank: 3, player: "Exemple C", points: 480, streak: 3 },
    { rank: 4, player: "Exemple D", points: 350, streak: 2 },
    { rank: 5, player: "Exemple E", points: 240, streak: 1 }
  ]
} as const;

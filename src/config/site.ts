export const site = {
  name: "PromptQuest",
  livesFree: 5,
  priceFree: 0,
  pricePro: 2500,
  currency: "FCFA",
  mobileMoneyLine: "Mobile Money accepté",
  levelMinutes: 5,
  territories: [
    { name: "Port Prompt", shortName: "Port Prompt", description: "Apprends à formuler une demande claire et à préciser le résultat attendu.", levels: 12, locked: false },
    { name: "Les Plaines de l’Apprentissage", shortName: "Les Plaines", description: "Découvre comment les exemples aident un modèle à produire une réponse.", levels: 12, locked: false },
    { name: "Le Massif des Modèles", shortName: "Le Massif", description: "Explore le contexte, les erreurs possibles et les limites des modèles.", levels: 10, locked: false },
    { name: "La Ville des Agents", shortName: "Les Agents", description: "Découpe une tâche et apprends à superviser un agent qui utilise des outils.", levels: 8, locked: true }
  ],
  xpThresholds: [0, 100, 500, 1500] as const,
  legal: { mentions: "/mentions-legales", privacy: "/confidentialite", contact: "mailto:bonjour@promptquest.example" },
  description: "Choisis un parcours, entraîne-toi avec des exercices et suis tes progrès sur la carte."
} as const;

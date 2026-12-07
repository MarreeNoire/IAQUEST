export type PromptEvaluation = {
  score: number;
  feedback: string[];
  criteria: { context: boolean; tone: boolean; format: boolean; constraints: boolean };
  status: "empty" | "too-short" | "off-topic" | "evaluated";
};

const NO_CRITERIA = { context: false, tone: false, format: false, constraints: false };

const STOPWORDS = new Set([
  "a", "au", "aux", "avec", "ce", "cela", "ces", "cet", "cette", "ceux", "chaque", "comme", "comment",
  "dans", "de", "des", "du", "elle", "en", "encore", "entre", "es", "est", "et", "etre", "eu", "fait",
  "faire", "faut", "il", "ils", "je", "la", "le", "les", "leur", "leurs", "lui", "ma", "mais", "me",
  "mes", "moi", "mon", "ne", "ni", "nos", "notre", "nous", "on", "ou", "par", "pas", "peut", "peuvent",
  "plus", "pour", "pourquoi", "qu", "que", "quel", "quelle", "qui", "sa", "sans", "se", "ses", "si",
  "son", "sont", "sous", "sur", "ta", "te", "tes", "toi", "ton", "tous", "tout", "toute", "toutes",
  "tu", "un", "une", "vos", "votre", "vous", "y", "doit", "doivent", "donc", "alors", "ainsi", "aussi",
  "bien", "tres", "trop", "etait"
]);

const TASK_WORDS = new Set([
  "decrire", "decris", "decrit", "expliquer", "explique", "comparer", "compare", "distinguer",
  "distingue", "elaborer", "elabore", "formuler", "formule", "transformer", "transforme", "analyser",
  "analyse", "specifier", "specifie", "condenser", "condense", "comprendre", "rediger", "redige",
  "ecrire", "ecris", "ecrit", "donner", "donne", "dire", "dis", "raconter", "presenter", "presente",
  "identifier", "identifie", "verifier", "verifie", "repondre", "reponds"
]);

// Accents and curly apostrophes are folded so "élève", "eleve" and "l’élève"
// all reach the same keywords and the same checks.
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’‘`]/g, "'")
    .toLocaleLowerCase("fr");
const tokenize = (text: string) => normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
const significantWords = (text: string) => tokenize(text).filter((word) => word.length >= 3 && !STOPWORDS.has(word));
const keyword = (text: string) => significantWords(text).filter((word) => word.length >= 4 && !TASK_WORDS.has(word));

// Rapproche « relance » de « relancer » ou « poli » de « poliment » sans vrai lemmatiseur.
function related(left: string, right: string) {
  return left.startsWith(right) || right.startsWith(left) || left.slice(0, 5) === right.slice(0, 5);
}

const CONTEXT = /client|contexte|situation|destinataire|facture|pour qui|eleve|classe|lecteur|public|association|equipe|utilisateur|collegue|camarade|etudiant|professeur|direction|patient|voisin/;
const TONE = /poli|professionnel|amical|ton |courtois|ferme|calme|chaleureux|neutre|bienveillant|respectueux/;
const FORMAT = /(\b\d+|\b(?:un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix))\s?(lignes?|mots|points|puces|etapes|phrases?|paragraphes?|questions)|\bformat\b|numerot|en (liste|tableau|plan|puces)|une (phrase|liste|procedure)|un paragraphe/;
const CONSTRAINTS = /sans |maximum|evite|inclu|respecte|limite|au moins|ne pas|ne revele pas|attends|demande confirmation|moins de|exactement|contrainte|aucun|n'ajoute|uniquement|en francais/;

const SCORE_FLOOR = 12;
const RELEVANCE_POINTS = 4;
const CRITERION_POINTS = 20;

export function evaluatePrompt(prompt: string, objective: string): PromptEvaluation {
  // TODO: remplacer cette évaluation pédagogique par un appel à une API LLM.
  const text = normalize(prompt);
  const answerWords = significantWords(prompt);

  if (!text.trim()) {
    return {
      score: 0,
      feedback: ["Écris ta réponse avant de l’évaluer."],
      criteria: NO_CRITERIA,
      status: "empty"
    };
  }

  if (answerWords.length < 3) {
    return {
      score: 0,
      feedback: ["Ta réponse est trop courte pour être évaluée : développe au moins une phrase complète qui répond à l’exercice."],
      criteria: NO_CRITERIA,
      status: "too-short"
    };
  }

  const objectiveKeywords = keyword(objective);
  const answerKeywords = keyword(prompt);
  const matches = answerKeywords.filter((word) => objectiveKeywords.some((item) => related(word, item)));

  if (objectiveKeywords.length > 0 && matches.length === 0) {
    return {
      score: 0,
      feedback: ["Ta réponse ne répond pas à l’exercice. Reprends l’objectif de la leçon et appuie-toi sur les notions expliquées juste avant."],
      criteria: NO_CRITERIA,
      status: "off-topic"
    };
  }

  const criteria = {
    context: CONTEXT.test(text),
    tone: TONE.test(text),
    format: FORMAT.test(text),
    constraints: CONSTRAINTS.test(text)
  };
  const presentCriteria = Object.values(criteria).filter(Boolean).length;
  const feedback = [
    !criteria.tone && "Aucun ton précisé.",
    !criteria.context && "La personne ou la situation n’est pas précisée.",
    !criteria.format && "Le format n’est pas demandé.",
    !criteria.constraints && "Ajoute une limite ou une règle à respecter."
  ].filter((item): item is string => Boolean(item)).slice(0, 3);

  // Relevance grounds the note in the lesson; the four craft criteria carry the
  // rest. A brief that satisfies three criteria therefore lands above 65.
  const relevance = SCORE_FLOOR + RELEVANCE_POINTS * Math.min(2, matches.length);
  const score = Math.min(100, relevance + presentCriteria * CRITERION_POINTS);
  return { score, feedback, criteria, status: "evaluated" };
}

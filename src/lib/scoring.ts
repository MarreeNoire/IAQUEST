export type CriterionKey = "context" | "tone" | "format" | "constraints";

export type RubricItem = {
  key: CriterionKey;
  label: string;
  met: boolean;
  required: boolean;
};

export type PromptEvaluation = {
  score: number;
  feedback: string[];
  criteria: Record<CriterionKey, boolean>;
  rubric: RubricItem[];
  status: "empty" | "too-short" | "not-instruction" | "off-topic" | "evaluated";
};

const NO_CRITERIA: Record<CriterionKey, boolean> = { context: false, tone: false, format: false, constraints: false };

const STOPWORDS = new Set([
  "a", "au", "aux", "avec", "ce", "cela", "ces", "cet", "cette", "ceux", "chaque", "comme", "comment",
  "dans", "de", "des", "du", "elle", "en", "encore", "entre", "es", "est", "et", "etre", "eu", "fait",
  "faire", "faut", "il", "ils", "je", "la", "le", "les", "leur", "leurs", "lui", "ma", "mais", "me",
  "mes", "moi", "mon", "ne", "ni", "nos", "notre", "nous", "on", "ou", "par", "pas", "peut", "peuvent",
  "plus", "pour", "pourquoi", "qu", "que", "quel", "quelle", "qui", "sa", "sans", "se", "ses", "si",
  "son", "sont", "sous", "sur", "ta", "te", "tes", "toi", "ton", "tous", "tout", "toute", "toutes",
  "tu", "un", "une", "vos", "votre", "vous", "y", "doit", "doivent", "donc", "alors", "ainsi", "aussi",
  "bien", "tres", "trop", "etait", "lu", "lui", "ceci", "voici"
]);

const TASK_WORDS = new Set([
  "decrire", "decris", "decrit", "expliquer", "explique", "comparer", "compare", "distinguer",
  "distingue", "elaborer", "elabore", "formuler", "formule", "transformer", "transforme", "analyser",
  "analyse", "specifier", "specifie", "condenser", "condense", "comprendre", "rediger", "redige",
  "ecrire", "ecris", "ecrit", "donner", "donne", "dire", "dis", "raconter", "presenter", "presente",
  "identifier", "identifie", "verifier", "verifie", "repondre", "reponds", "produire", "produis"
]);

const NUMBER_WORDS: Record<string, number> = {
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10
};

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
// Mots présents partout : les compter comme « parle du sujet » laisserait
// passer une recette de cuisine dans une leçon sur les consignes.
const GENERIC_WORDS = new Set([
  "demande", "demander", "demandant", "message", "texte", "exemple", "reponse", "consigne",
  "phrase", "travail", "chose", "sujet", "version", "personne", "explication", "information"
]);

// Les nombres servent de spécifications ("trois titres") : ils ne doivent pas
// suffire à prouver que la réponse parle du sujet.
const keyword = (text: string) => significantWords(text).filter((word) =>
  word.length >= 4 && !TASK_WORDS.has(word) && !GENERIC_WORDS.has(word) && !/^\d+$/.test(word) && !(word in NUMBER_WORDS));

// Rapproche « relance » de « relancer » ou « poli » de « poliment » sans vrai lemmatiseur.
function related(left: string, right: string) {
  return left.startsWith(right) || right.startsWith(left) || left.slice(0, 5) === right.slice(0, 5);
}

const sentenceCount = (text: string) => text.split(/[.!?…]+/).map((part) => part.trim()).filter((part) => part.length > 3).length;
const wordCount = (text: string) => tokenize(text).length;
// Une vraie phrase française contient des mots outils. Un sac de mots-clés n'en a aucun.
const stopwordRatio = (text: string) => {
  const tokens = tokenize(text);
  if (!tokens.length) return 0;
  return tokens.filter((token) => STOPWORDS.has(token)).length / tokens.length;
};
const stopwordCount = (text: string) => tokenize(text).filter((token) => STOPWORDS.has(token)).length;

const TONE_IN_ANSWER = /cordial|poli|professionnel|amical|courtois|ferme|calme|chaleureux|neutre|bienveillant|respectueux|accueillant|empathique|direct|formel|familier|simple|pedagogue|(?:un|le|ce|avec un|sur un|d'un)\s+ton\b/;
const TONE_IN_BRIEF = /ton\b|cordial|poli|accueillant|culpabilis|professionnel|bienveillant|neutre|ferme|amical/;

const LIMIT_IN_ANSWER = /sans\b|maximum|au moins|au plus|moins de|ne\s+\w+\s+pas|n'ajoute|uniquement|exactement|limite|garde|conserve|respecte|en francais|\d+\s*(?:minutes?|mots?|lignes?|phrases?|points?)/;
const LIMIT_IN_BRIEF = /sans\b|maximum|au moins|au plus|moins de|ne\s+\w+\s+pas|n'ajoute|uniquement|exactement|limite|garde|conserve|trop\b|court|longue|en francais/;

const CONTEXT_IN_ANSWER = /client|equipe|collegues|recrues|atelier|annonce|destinataire|public|eleve|classe|lecteur|association|utilisateur|voisin|patient|professeur|direction|organisateur|debutant|destine|pour (?:un|une|les|des|le|la|ton|ta|mes|mon)\b/;
const CONTEXT_IN_BRIEF = /client|equipe|collegues|recrues|atelier|annonce|destinataire|public|eleve|classe|lecteur|association|utilisateur|organisateur|debutant|destine\b/;

const VERIFY_IN_BRIEF = /verifi|control|relis|relecture/;
const VERIFY_IN_ANSWER = /verifi|controle|relis|relecture|valide|relu/;

const FORMAT_SPEC = /(\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\s+(phrases?|lignes?|mots?|titres?|points?|puces?|etapes?|questions?|paragraphes?)/;

const SCORE_FLOOR = 12;
const RELEVANCE_POINTS = 4;
const RUBRIC_POINTS = 80;

function numberWord(value: number) {
  return Object.entries(NUMBER_WORDS).find(([, number]) => number === value)?.[0] ?? String(value);
}

type FormatSpec = { count: number; unit: string };

function readFormatSpec(brief: string): FormatSpec | null {
  const match = FORMAT_SPEC.exec(brief);
  if (!match) return null;
  const count = NUMBER_WORDS[match[1]] ?? Number.parseInt(match[1], 10);
  if (!Number.isFinite(count) || count <= 0) return null;
  return { count, unit: match[2] };
}

function formatRespected(answer: string, answerNormalized: string, spec: FormatSpec) {
  const unitRoot = spec.unit.replace(/s$/, "");
  const stated = new RegExp(`(?:\\b${spec.count}\\b|\\b${numberWord(spec.count)}\\b)\\s*${unitRoot}`);
  if (stated.test(answerNormalized)) return true;
  if (unitRoot === "question") return answer.includes("?");
  if (unitRoot === "phrase" || unitRoot === "ligne") return sentenceCount(answer) >= spec.count;
  if (unitRoot === "mot") return wordCount(answer) <= spec.count;
  return false;
}

/**
 * Builds the grading grid from the brief the learner had to answer, not from a
 * fixed list of keywords: a lesson asking for "deux phrases" is checked on the
 * shape of the answer, a lesson asking for a "ton" on the tone, and so on.
 */
function buildRubric(answer: string, normalizedAnswer: string, brief: string): RubricItem[] {
  const normalizedBrief = normalize(brief);
  const items: RubricItem[] = [];

  const spec = readFormatSpec(normalizedBrief);
  if (spec) {
    const unit = spec.unit.replace(/s$/, "");
    const label = `Respecter la forme demandée : ${spec.count} ${unit}${spec.count > 1 ? "s" : ""}`;
    items.push({ key: "format", label, met: formatRespected(answer, normalizedAnswer, spec), required: true });
  }

  if (CONTEXT_IN_BRIEF.test(normalizedBrief)) {
    items.push({ key: "context", label: "Situer la demande : destinataire, lieu ou public", met: CONTEXT_IN_ANSWER.test(normalizedAnswer), required: true });
  }

  if (TONE_IN_BRIEF.test(normalizedBrief)) {
    items.push({ key: "tone", label: "Indiquer le ton attendu", met: TONE_IN_ANSWER.test(normalizedAnswer), required: true });
  }

  if (LIMIT_IN_BRIEF.test(normalizedBrief)) {
    items.push({ key: "constraints", label: "Nommer une limite ou une règle à respecter", met: LIMIT_IN_ANSWER.test(normalizedAnswer), required: true });
  }

  if (VERIFY_IN_BRIEF.test(normalizedBrief)) {
    items.push({ key: "constraints", label: "Prévoir la vérification demandée", met: VERIFY_IN_ANSWER.test(normalizedAnswer), required: true });
  }

  if (!items.length) {
    items.push({ key: "context", label: "Reprendre la situation de l’exercice", met: exerciseCoverage(answer, normalizedBrief) >= 0.3, required: true });
  }

  return items;
}

// Part des notions de l'énoncé réellement reprises par l'élève. Sert de grille
// par défaut quand l'énoncé ne demande ni forme, ni ton, ni limite explicites.
function exerciseCoverage(answer: string, brief: string) {
  const briefKeywords = Array.from(new Set(keyword(brief)));
  if (!briefKeywords.length) return 1;
  const answerKeywords = keyword(answer);
  const covered = briefKeywords.filter((item) => answerKeywords.some((word) => related(word, item)));
  return covered.length / briefKeywords.length;
}

export function evaluatePrompt(prompt: string, objective: string, exercise?: string, correction?: string): PromptEvaluation {
  // TODO: remplacer cette grille par un appel à une API LLM.
  const answer = prompt.trim();
  const text = normalize(answer);
  const answerWords = significantWords(answer);

  if (!text) {
    return {
      score: 0,
      feedback: ["Écris ta réponse avant de l’évaluer."],
      criteria: NO_CRITERIA,
      rubric: [],
      status: "empty"
    };
  }

  if (answerWords.length < 4) {
    return {
      score: 0,
      feedback: ["Ta réponse est trop courte pour être évaluée : développe au moins une phrase complète qui répond à l’exercice."],
      criteria: NO_CRITERIA,
      rubric: [],
      status: "too-short"
    };
  }

  // Un empilement de mots-clés n'est pas une consigne : on exige des mots outils
  // et une ponctuation de phrase avant de noter quoi que ce soit.
  if (stopwordCount(answer) < 2 || stopwordRatio(answer) < 0.22 || sentenceCount(answer) < 1) {
    return {
      score: 0,
      feedback: ["Ce n’est pas encore une consigne : écris une ou deux phrases complètes, comme tu parlerais à quelqu’un."],
      criteria: NO_CRITERIA,
      rubric: [],
      status: "not-instruction"
    };
  }

  const lessonText = [exercise, objective, correction].filter(Boolean).join(" ");
  const lessonKeywords = Array.from(new Set(keyword(lessonText)));
  const answerKeywords = keyword(answer);
  const matches = answerKeywords.filter((word) => lessonKeywords.some((item) => related(word, item)));

  if (lessonKeywords.length > 0 && matches.length === 0) {
    return {
      score: 0,
      feedback: ["Ta réponse ne répond pas à l’exercice. Reprends la situation décrite dans l’énoncé et appuie-toi sur les notions expliquées juste avant."],
      criteria: NO_CRITERIA,
      rubric: [],
      status: "off-topic"
    };
  }

  // La grille vient de l'énoncé (ce que l'élève devait produire), jamais du
  // corrigé : celui-ci ne sert qu'à élargir le vocabulaire de la leçon.
  const brief = exercise?.trim() || objective;
  const rubric = buildRubric(answer, text, brief);
  if (!rubric.length) rubric.push({ key: "context", label: "Reprendre la situation de l’exercice", met: true, required: true });
  const required = rubric.filter((item) => item.required);
  const relevance = SCORE_FLOOR + RELEVANCE_POINTS * Math.min(2, matches.length);

  const points = Math.floor(RUBRIC_POINTS / required.length);
  const score = relevance + required.reduce((total, item) => total + (item.met ? points : 0), 0);
  const criteria: Record<CriterionKey, boolean> = {
    context: rubric.filter((item) => item.key === "context").every((item) => item.met),
    tone: rubric.filter((item) => item.key === "tone").every((item) => item.met),
    format: rubric.filter((item) => item.key === "format").every((item) => item.met),
    constraints: rubric.filter((item) => item.key === "constraints").every((item) => item.met)
  };
  const feedback = required.filter((item) => !item.met).map((item) => `Il manque : ${item.label.toLowerCase()}.`).slice(0, 3);

  return { score: Math.min(100, score), feedback, criteria, rubric, status: "evaluated" };
}

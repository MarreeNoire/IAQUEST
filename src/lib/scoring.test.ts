import assert from "node:assert/strict";
import test from "node:test";
import { evaluatePrompt } from "@/lib/scoring";

// Énoncés réels des premières leçons, avec le corrigé officiel de l'application.
const lessonOne = {
  objective: "Distinguer un assistant génératif d’un moteur de recherche ou d’un décideur humain.",
  exercise: "Rédige en deux phrases un brief demandant à un assistant d’aider à préparer un atelier, en précisant une tâche qu’il peut faire et un fait que tu vérifieras.",
  correction: "Propose trois titres accueillants pour un atelier de réparation de vélos destiné aux débutants. Je vérifierai auprès de l’organisateur la date et la disponibilité du matériel avant de diffuser l’annonce.",
};

const lessonTwo = {
  objective: "Formuler une première demande qui donne à l’assistant une tâche et un contexte exploitables.",
  exercise: "Écris une demande initiale de deux ou trois phrases pour obtenir un court message invitant des collègues à une réunion de 20 minutes sur l’accueil des nouvelles recrues.",
  correction: "Pour ce message, précise le destinataire, le but, la durée et le ton. Rédige un message cordial à l’équipe pour proposer une réunion de 20 minutes sur l’accueil des nouvelles recrues, puis donne deux créneaux possibles.",
};

const lessonFour = {
  objective: "Décider si une tâche relève d’un échange, d’une collaboration documentaire ou d’un travail sur du code.",
  exercise: "Rédige un mini-plan de tri pour ces tâches : expliquer un concept, résumer un dossier de textes, corriger une fonction. Associe un type d’espace à chacune et justifie un choix.",
  correction: "Expliquer un concept relève de l’échange, résumer un dossier de l’espace documentaire, corriger une fonction de l’espace de code.",
};

const scoreOf = (prompt: string, lesson: { objective: string; exercise: string; correction: string }) =>
  evaluatePrompt(prompt, lesson.objective, lesson.exercise, lesson.correction);

test("le corrigé officiel d’une leçon valide l’étape", () => {
  const result = scoreOf(lessonOne.correction, lessonOne);
  assert.equal(result.status, "evaluated");
  assert.ok(result.score >= 65, `score attendu >= 65, reçu ${result.score}`);
  assert.deepEqual(result.feedback, []);
});

test("une réponse complète à l’énoncé valide une leçon sans forme imposée", () => {
  const answer = "Pour trier ces tâches, je répartis : expliquer un concept dans un échange avec l’assistant, résumer un dossier de textes dans un espace documentaire partagé, corriger une fonction dans un espace de code. Je justifie ce choix en une phrase : chaque tâche rejoint l’espace qui garde ses références.";
  const result = scoreOf(answer, lessonFour);
  assert.equal(result.status, "evaluated");
  assert.ok(result.score >= 65, `score attendu >= 65, reçu ${result.score}`);
});

test("la grille vient de l’énoncé, pas d’une liste de mots-clés", () => {
  const result = scoreOf(lessonTwo.correction, lessonTwo);
  const labels = result.rubric.map((item) => item.label);
  assert.ok(labels.some((label) => label.includes("2 phrases") || label.includes("3 phrases")), labels.join(" | "));
  assert.ok(result.rubric.every((item) => item.required));
});

test("un empilement de mots-clés n’est pas une consigne", () => {
  const result = scoreOf("contexte client poli 3 lignes sans", lessonTwo);
  assert.equal(result.score, 0);
  assert.equal(result.status, "not-instruction");
});

test("une réponse hors sujet n’est pas notée", () => {
  const result = scoreOf("La recette du gâteau au chocolat demande du beurre et trois œufs.", lessonOne);
  assert.equal(result.score, 0);
  assert.equal(result.status, "off-topic");
});

test("une consigne vague reste sous le seuil de validation", () => {
  const result = scoreOf("Fais un message sympa pour dire la réunion.", lessonTwo);
  assert.equal(result.status, "evaluated");
  assert.ok(result.score < 65, `score attendu < 65, reçu ${result.score}`);
  assert.ok(result.feedback.length > 0);
  assert.ok(result.feedback.every((line) => line.startsWith("Il manque")));
});

test("un critère manquant est nommé dans le retour", () => {
  const result = scoreOf("Préviens les collègues de la réunion, merci.", lessonTwo);
  const unmet = result.rubric.filter((item) => !item.met).map((item) => item.label.toLowerCase());
  assert.ok(unmet.length > 0, "au moins un critère doit rester à compléter");
  assert.ok(result.feedback.every((line) => line.startsWith("Il manque")));
  assert.ok(result.feedback.every((line) => unmet.some((label) => line.includes(label))), result.feedback.join(" | "));
});

test("une réponse vide n’est pas évaluée", () => {
  const result = evaluatePrompt("   ", lessonOne.objective, lessonOne.exercise, lessonOne.correction);
  assert.equal(result.score, 0);
  assert.equal(result.status, "empty");
  assert.deepEqual(result.rubric, []);
});

test("une réponse trop courte n’est pas évaluée", () => {
  const result = evaluatePrompt("oui", lessonOne.objective, lessonOne.exercise, lessonOne.correction);
  assert.equal(result.score, 0);
  assert.equal(result.status, "too-short");
});

test("les accents et les apostrophes ne changent pas la note", () => {
  const accented = scoreOf("Rédige un message cordial à l’équipe pour proposer une réunion de 20 minutes sur l’accueil des nouvelles recrues. Reste bref et donne deux créneaux.", lessonTwo);
  const plain = scoreOf("Redige un message cordial a l'equipe pour proposer une reunion de 20 minutes sur l'accueil des nouvelles recrues. Reste bref et donne deux creneaux.", lessonTwo);

  assert.equal(accented.score, plain.score);
  assert.deepEqual(accented.criteria, plain.criteria);
});

test("les duels gardent une évaluation exploitable sans énoncé de leçon", () => {
  const result = evaluatePrompt("Rédige un résumé de trois lignes pour une équipe presse.", "Résumer un article de presse en trois lignes.");
  assert.equal(result.status, "evaluated");
  assert.ok(result.score > 0);
});

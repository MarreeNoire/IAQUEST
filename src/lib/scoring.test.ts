import assert from "node:assert/strict";
import test from "node:test";
import { evaluatePrompt } from "@/lib/scoring";
import { demo } from "@/config/demo";

test("un prompt vague obtient la note de départ et nomme les informations manquantes", () => {
  const result = evaluatePrompt(demo.challenge.weakPrompt, demo.challenge.objective);

  assert.equal(result.score, 28);
  assert.deepEqual(result.feedback, [
    "Aucun ton précisé.",
    "La personne ou la situation n’est pas précisée.",
    "Le format n’est pas demandé."
  ]);
});

test("le prompt corrigé atteint la note de démonstration sans retour manquant", () => {
  const result = evaluatePrompt(demo.challenge.improvedPrompt, demo.challenge.objective);

  assert.equal(result.score, 91);
  assert.deepEqual(result.feedback, []);
  assert.deepEqual(result.criteria, { context: true, tone: true, format: true, constraints: true });
});

test("une consigne vide ne reçoit pas de points", () => {
  const result = evaluatePrompt("   ", demo.challenge.objective);

  assert.equal(result.score, 0);
  assert.equal(result.status, "empty");
  assert.deepEqual(result.criteria, { context: false, tone: false, format: false, constraints: false });
  assert.deepEqual(result.feedback, ["Écris ta réponse avant de l’évaluer."]);
});

test("une réponse trop courte n’est pas notée", () => {
  const result = evaluatePrompt("oui", demo.challenge.objective);

  assert.equal(result.score, 0);
  assert.equal(result.status, "too-short");
});

test("une réponse hors sujet n’est pas notée", () => {
  const objective = "Décrire ce que les modèles génératifs savent faire et pourquoi leurs réponses doivent être examinées.";
  const result = evaluatePrompt("La banane bleue vole au-dessus du jardin pendant que le chat dort au soleil.", objective);

  assert.equal(result.score, 0);
  assert.equal(result.status, "off-topic");
  assert.deepEqual(result.criteria, { context: false, tone: false, format: false, constraints: false });
  assert.equal(result.feedback.length, 1);
});

test("un brief complet dépasse le seuil de validation", () => {
  const objective = "Rédiger une demande qui précise la tâche, le contexte, les contraintes et la forme attendue.";
  const result = evaluatePrompt("Pour l’équipe support, transforme ces notes en procédure numérotée de cinq étapes. Contrainte : n’ajoute aucune étape absente. Forme attendue : une liste claire en français.", objective);

  assert.equal(result.status, "evaluated");
  assert.ok(result.score >= 65, `score attendu >= 65, reçu ${result.score}`);
});

test("une réponse sur le sujet reste évaluée", () => {
  const objective = "Décrire ce que les modèles génératifs savent faire et pourquoi leurs réponses doivent être examinées.";
  const result = evaluatePrompt("Un modèle génératif peut résumer ou reformuler, mais ses réponses peuvent contenir des erreurs, donc il faut vérifier les faits importants.", objective);

  assert.equal(result.status, "evaluated");
  assert.ok(result.score > 0);
});

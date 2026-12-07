import assert from "node:assert/strict";
import test from "node:test";
import { evaluatePrompt } from "@/lib/scoring";

const challenge = {
  objective: "Écris trois lignes pour relancer poliment un client qui n’a pas encore payé.",
  weakPrompt: "écris un mail de relance",
  improvedPrompt: "Écris à un client qui n’a pas réglé sa facture de mars. Garde un ton poli et ferme, trois lignes maximum. Termine par une formule de politesse et tutoie-le.",
};

test("un prompt vague obtient une note basse et nomme les informations manquantes", () => {
  const result = evaluatePrompt(challenge.weakPrompt, challenge.objective);

  assert.equal(result.score, 16);
  assert.deepEqual(result.feedback, [
    "Aucun ton précisé.",
    "La personne ou la situation n’est pas précisée.",
    "Le format n’est pas demandé."
  ]);
});

test("le prompt corrigé atteint 100 sur 100 sans retour manquant", () => {
  const result = evaluatePrompt(challenge.improvedPrompt, challenge.objective);

  assert.equal(result.score, 100);
  assert.deepEqual(result.feedback, []);
  assert.deepEqual(result.criteria, { context: true, tone: true, format: true, constraints: true });
});

test("les accents et les apostrophes ne changent pas la note", () => {
  const objective = "Rédiger une demande claire pour une élève de seconde.";
  const accented = evaluatePrompt("Rédige trois lignes pour une élève, sur un ton poli, sans jargon.", objective);
  const plain = evaluatePrompt("Redige trois lignes pour une eleve, sur un ton poli, sans jargon.", objective);

  assert.equal(accented.score, plain.score);
  assert.deepEqual(accented.criteria, plain.criteria);
});

test("une consigne vide ne reçoit pas de points", () => {
  const result = evaluatePrompt("   ", challenge.objective);

  assert.equal(result.score, 0);
  assert.equal(result.status, "empty");
  assert.deepEqual(result.criteria, { context: false, tone: false, format: false, constraints: false });
  assert.deepEqual(result.feedback, ["Écris ta réponse avant de l’évaluer."]);
});

test("une réponse trop courte n’est pas notée", () => {
  const result = evaluatePrompt("oui", challenge.objective);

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
  assert.ok(result.score <= 100, "le score ne dépasse jamais 100");
});

test("une réponse sur le sujet reste évaluée", () => {
  const objective = "Décrire ce que les modèles génératifs savent faire et pourquoi leurs réponses doivent être examinées.";
  const result = evaluatePrompt("Un modèle génératif peut résumer ou reformuler, mais ses réponses peuvent contenir des erreurs, donc il faut vérifier les faits importants.", objective);

  assert.equal(result.status, "evaluated");
  assert.ok(result.score > 0);
});

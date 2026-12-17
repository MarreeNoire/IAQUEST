import assert from "node:assert/strict";
import test from "node:test";
import { gradeQuiz, parseQuiz, publicQuiz } from "./quiz";

const validQuiz = [
  {
    id: "q1",
    prompt: "À quoi servent les instructions d’un Project ?",
    options: [
      { id: "a", label: "À définir le ton et le format de toutes ses conversations" },
      { id: "b", label: "À renommer le projet" },
      { id: "c", label: "À supprimer les fichiers téléversés" },
    ],
    answer: "a",
    explanation: "Les instructions enregistrées s’appliquent à toutes les conversations du Project.",
  },
  {
    id: "q2",
    prompt: "Un fichier de la base de connaissances est disponible où ?",
    options: [
      { id: "a", label: "Dans une seule conversation" },
      { id: "b", label: "Dans toutes les conversations du Project" },
    ],
    answer: "b",
    explanation: "La base de connaissances est partagée par le Project entier.",
  },
];

test("un QCM valide est lu intégralement", () => {
  const quiz = parseQuiz(validQuiz);
  assert.equal(quiz.length, 2);
  assert.equal(quiz[0].answer, "a");
  assert.equal(quiz[1].options.length, 2);
});

test("les réponses ne sont pas exposées avant la soumission", () => {
  const view = publicQuiz(parseQuiz(validQuiz));
  assert.deepEqual(Object.keys(view[0]).sort(), ["id", "options", "prompt"]);
});

test("une question malformée est écartée sans casser la leçon", () => {
  assert.deepEqual(parseQuiz(null), []);
  assert.deepEqual(parseQuiz("texte"), []);
  assert.equal(parseQuiz([{ id: "q1", prompt: "Trop court", options: [], answer: "a", explanation: "non" }]).length, 0);
  assert.equal(parseQuiz([{ ...validQuiz[0], answer: "z" }]).length, 0);
  assert.equal(parseQuiz([{ ...validQuiz[0], options: [{ id: "a", label: "Seule option" }] }]).length, 0);
  assert.equal(parseQuiz([validQuiz[0], validQuiz[0]]).length, 1);
});

test("la correction distingue les bonnes et les mauvaises réponses", () => {
  const quiz = parseQuiz(validQuiz);
  const result = gradeQuiz(quiz, [
    { questionId: "q1", optionId: "a" },
    { questionId: "q2", optionId: "a" },
  ]);
  assert.equal(result.total, 2);
  assert.equal(result.correct, 1);
  assert.equal(result.passed, false);
  assert.equal(result.items[0].correct, true);
  assert.equal(result.items[1].correct, false);
  assert.equal(result.items[1].answerId, "b");
  assert.ok(result.items[1].explanation.length > 10);
});

test("une question sans réponse est comptée fausse", () => {
  const result = gradeQuiz(parseQuiz(validQuiz), [{ questionId: "q1", optionId: "a" }]);
  assert.equal(result.correct, 1);
  assert.equal(result.items[1].chosenId, null);
  assert.equal(result.items[1].correct, false);
});

test("tout juste donne un QCM validé", () => {
  const result = gradeQuiz(parseQuiz(validQuiz), [
    { questionId: "q1", optionId: "a" },
    { questionId: "q2", optionId: "b" },
  ]);
  assert.equal(result.passed, true);
  assert.equal(result.correct, 2);
});

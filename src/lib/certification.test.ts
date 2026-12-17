import assert from "node:assert/strict";
import test from "node:test";
import { buildExam, examScore, isCertified } from "./certification";
import type { QuizQuestion } from "./quiz";

function question(id: string): QuizQuestion {
  return {
    id,
    prompt: `Question ${id} sur la leçon.`,
    options: [
      { id: "a", label: "Réponse A" },
      { id: "b", label: "Réponse B" },
    ],
    answer: "a",
    explanation: "Parce que la réponse A est correcte.",
  };
}

test("buildExam ne tire jamais plus de questions que la réserve", () => {
  const concepts = ["a", "b", "c"].map(question);
  assert.deepEqual(buildExam(concepts, 10).map((item) => item.id).sort(), ["a", "b", "c"]);
});

test("buildExam retourne des questions uniques", () => {
  const concepts = Array.from({ length: 40 }, (_, index) => question(`q${index}`));
  const exam = buildExam(concepts, 10, () => 0.42);
  assert.equal(exam.length, 10);
  assert.equal(new Set(exam.map((item) => item.id)).size, 10);
});

test("un score de 80 % suffit, en dessous non", () => {
  assert.equal(examScore(8, 10), 80);
  assert.equal(isCertified(8, 10), true);
  assert.equal(isCertified(7, 10), false);
  assert.equal(isCertified(0, 0), false);
});

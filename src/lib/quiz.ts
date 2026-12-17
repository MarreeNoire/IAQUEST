export type QuizOption = { id: string; label: string };

export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
  answer: string;
  explanation: string;
};

export type QuizAnswer = { questionId: string; optionId: string };

export type QuizItemResult = {
  questionId: string;
  prompt: string;
  chosenId: string | null;
  chosenLabel: string | null;
  answerId: string;
  answerLabel: string;
  correct: boolean;
  explanation: string;
};

export type QuizResult = {
  total: number;
  correct: number;
  passed: boolean;
  items: QuizItemResult[];
};

export type QuizQuestionView = { id: string; prompt: string; options: QuizOption[] };

const MAX_QUESTIONS = 6;
const MAX_OPTIONS = 5;

const filled = (value: unknown, minimum: number) =>
  typeof value === "string" && value.trim().length >= minimum;

function readOptions(value: unknown): QuizOption[] {
  if (!Array.isArray(value)) return [];
  const options: QuizOption[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Record<string, unknown>;
    if (!filled(entry.id, 1) || !filled(entry.label, 1)) continue;
    const id = (entry.id as string).trim();
    if (options.some((option) => option.id === id)) continue;
    options.push({ id, label: (entry.label as string).trim() });
  }
  return options.length >= 2 && options.length <= MAX_OPTIONS ? options : [];
}

/**
 * Reads the `quiz` JSON column. A malformed question is dropped instead of
 * breaking the lesson page: the quiz is editorial content, the lesson is not.
 */
export function parseQuiz(value: unknown): QuizQuestion[] {
  if (!Array.isArray(value)) return [];
  const questions: QuizQuestion[] = [];
  for (const raw of value) {
    if (questions.length === MAX_QUESTIONS) break;
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Record<string, unknown>;
    if (!filled(entry.id, 1) || !filled(entry.prompt, 8) || !filled(entry.explanation, 8)) continue;
    const id = (entry.id as string).trim();
    if (questions.some((question) => question.id === id)) continue;
    const options = readOptions(entry.options);
    if (!options.length) continue;
    const answer = typeof entry.answer === "string" ? entry.answer.trim() : "";
    if (!options.some((option) => option.id === answer)) continue;
    questions.push({
      id,
      prompt: (entry.prompt as string).trim(),
      options,
      answer,
      explanation: (entry.explanation as string).trim(),
    });
  }
  return questions;
}

/** The answers and explanations stay on the server until the learner submits. */
export function publicQuiz(questions: QuizQuestion[]): QuizQuestionView[] {
  return questions.map((question) => ({ id: question.id, prompt: question.prompt, options: question.options }));
}

export function gradeQuiz(questions: QuizQuestion[], answers: QuizAnswer[]): QuizResult {
  const chosen = new Map(answers.map((answer) => [answer.questionId, answer.optionId]));
  const items = questions.map((question) => {
    const chosenId = chosen.get(question.id) ?? null;
    const chosenOption = question.options.find((option) => option.id === chosenId) ?? null;
    const answerOption = question.options.find((option) => option.id === question.answer);
    return {
      questionId: question.id,
      prompt: question.prompt,
      chosenId: chosenOption?.id ?? null,
      chosenLabel: chosenOption?.label ?? null,
      answerId: question.answer,
      answerLabel: answerOption?.label ?? question.answer,
      correct: chosenOption?.id === question.answer,
      explanation: question.explanation,
    };
  });
  const correct = items.filter((item) => item.correct).length;
  return { total: items.length, correct, passed: items.length > 0 && correct === items.length, items };
}

export function unansweredQuestionIds(questions: QuizQuestion[], answers: Record<string, string>) {
  return questions.filter((question) => !answers[question.id]).map((question) => question.id);
}

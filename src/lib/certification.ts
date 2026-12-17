import type { QuizQuestion } from "./quiz";

/** Nombre de questions tirées du parcours pour l'examen de certification. */
export const EXAM_SIZE = 10;

/** Score minimal (en pourcentage) pour obtenir la certification. */
export const PASS_PERCENT = 80;

/** Les réponses envoyées ne peuvent pas dépasser la taille maximale de l'examen. */
export const MAX_EXAM_ANSWERS = 12;

/**
 * Tire un examen sans doublon dans les questionnaires du parcours. Le tirage
 * est fait côté serveur : les réponses restent hors du navigateur.
 */
export function buildExam(pool: QuizQuestion[], size = EXAM_SIZE, random: () => number = Math.random): QuizQuestion[] {
  const limit = Math.min(size, pool.length);
  if (limit <= 0) return [];
  const shuffled = [...pool];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled.slice(0, limit);
}

export function examScore(correct: number, total: number): number {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

export function isCertified(correct: number, total: number): boolean {
  return total > 0 && examScore(correct, total) >= PASS_PERCENT;
}

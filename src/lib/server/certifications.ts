import { randomInt } from "node:crypto";
import { db } from "./db";
import { DomainError } from "./errors";
import { gradeQuiz, parseQuiz, publicQuiz, type QuizAnswer, type QuizResult } from "@/lib/quiz";
import { buildExam, examScore, isCertified, EXAM_SIZE, PASS_PERCENT } from "@/lib/certification";

export type CertificationAward = {
  code: string;
  score: number;
  total: number;
  percent: number;
  awardedAt: string;
};

export type CertificationSummary = {
  slug: string;
  title: string;
  description: string;
  outcome: string;
  lessonCount: number;
  completedLessons: number;
  questionCount: number;
  availableQuestions: number;
  passingScore: number;
  eligible: boolean;
  certified: CertificationAward | null;
};

type QuestionPool = ReturnType<typeof parseQuiz>;

/**
 * Les questionnaires de leçon réutilisent les mêmes identifiants (q1, q2…).
 * On les préfixe par la leçon pour que l'examen tire des questions distinctes
 * et que la correction retrouve la bonne réponse.
 */
function questionsOf(levels: { id: string; quiz: unknown }[]): QuestionPool {
  return levels.flatMap((level) =>
    parseQuiz(level.quiz).map((question) => ({ ...question, id: `${level.id}:${question.id}` })),
  );
}

function remainingLessons(lessonCount: number, completedLessons: number) {
  return Math.max(0, lessonCount - completedLessons);
}

function lockedMessage(lessonCount: number, completedLessons: number) {
  const remaining = remainingLessons(lessonCount, completedLessons);
  return `Termine encore ${remaining} leçon${remaining > 1 ? "s" : ""} de ce parcours pour ouvrir l’examen de certification.`;
}

function awardView(certification: { code: string; score: number; total: number; awardedAt: Date }): CertificationAward {
  return {
    code: certification.code,
    score: certification.score,
    total: certification.total,
    percent: certification.score,
    awardedAt: certification.awardedAt.toISOString(),
  };
}

async function loadCourse(slug: string, profileId: string) {
  const course = await db.territory.findUnique({
    where: { slug },
    include: {
      levels: {
        where: { archivedAt: null },
        orderBy: { order: "asc" },
        select: { id: true, quiz: true, progress: { where: { profileId }, select: { completedAt: true } } },
      },
      certifications: { where: { profileId } },
    },
  });
  if (!course || course.archivedAt) throw new DomainError("Ce parcours n’existe pas.", 404);

  const questions = questionsOf(course.levels);
  const completedLessons = course.levels.filter((level) => level.progress[0]?.completedAt).length;
  return { course, questions, completedLessons, lessonCount: course.levels.length };
}

function summaryFor(
  course: { slug: string; title: string; description: string; outcome: string },
  questions: QuestionPool,
  lessonCount: number,
  completedLessons: number,
  certification: { code: string; score: number; total: number; awardedAt: Date } | null,
): CertificationSummary {
  return {
    slug: course.slug,
    title: course.title,
    description: course.description,
    outcome: course.outcome,
    lessonCount,
    completedLessons,
    questionCount: Math.min(EXAM_SIZE, questions.length),
    availableQuestions: questions.length,
    passingScore: PASS_PERCENT,
    eligible: lessonCount > 0 && completedLessons >= lessonCount && questions.length > 0,
    certified: certification ? awardView(certification) : null,
  };
}

export async function listCertifications(profileId: string): Promise<{ courses: CertificationSummary[] }> {
  const territories = await db.territory.findMany({
    where: { archivedAt: null },
    orderBy: { order: "asc" },
    include: {
      levels: {
        where: { archivedAt: null },
        orderBy: { order: "asc" },
        select: { id: true, quiz: true, progress: { where: { profileId }, select: { completedAt: true } } },
      },
      certifications: { where: { profileId } },
    },
  });

  return {
    courses: territories.map((territory) => {
      const questions = questionsOf(territory.levels);
      const completedLessons = territory.levels.filter((level) => level.progress[0]?.completedAt).length;
      return summaryFor(territory, questions, territory.levels.length, completedLessons, territory.certifications[0] ?? null);
    }),
  };
}

export async function getExam(profileId: string, slug: string) {
  const { course, questions, completedLessons, lessonCount } = await loadCourse(slug, profileId);
  if (completedLessons < lessonCount) throw new DomainError(lockedMessage(lessonCount, completedLessons), 403);
  if (!questions.length) throw new DomainError("Ce parcours n’a pas encore de questionnaire de certification.", 404);

  const exam = buildExam(questions);
  return {
    course: { slug: course.slug, title: course.title, description: course.description, outcome: course.outcome },
    questions: publicQuiz(exam),
    questionCount: exam.length,
    availableQuestions: questions.length,
    passingScore: PASS_PERCENT,
  };
}

export async function submitCertification(profileId: string, slug: string, answers: QuizAnswer[]) {
  const { course, questions, completedLessons, lessonCount } = await loadCourse(slug, profileId);
  if (completedLessons < lessonCount) throw new DomainError(lockedMessage(lessonCount, completedLessons), 403);

  const pool = new Map(questions.map((question) => [question.id, question]));
  const seen = new Set<string>();
  for (const answer of answers) {
    if (!pool.has(answer.questionId)) throw new DomainError("Une question de cet examen n’existe plus. Relance l’examen.", 400);
    seen.add(answer.questionId);
  }

  const required = Math.min(EXAM_SIZE, questions.length);
  if (seen.size < required) {
    throw new DomainError("Réponds à toutes les questions avant de valider ton examen.", 400);
  }

  const selected = questions.filter((question) => seen.has(question.id));
  const result: QuizResult = gradeQuiz(selected, answers);
  const percent = examScore(result.correct, result.total);
  const passed = isCertified(result.correct, result.total);
  const existing = course.certifications[0] ?? null;

  let certification = existing ? awardView(existing) : null;
  if (passed && percent > (existing?.score ?? -1)) {
    if (existing) {
      const updated = await db.certification.update({
        where: { profileId_territoryId: { profileId, territoryId: course.id } },
        data: { score: percent, total: result.total },
      });
      certification = awardView(updated);
    } else {
      const created = await db.certification.create({
        data: {
          profileId,
          territoryId: course.id,
          score: percent,
          total: result.total,
          code: certificateCode(course.slug),
        },
      });
      certification = awardView(created);
    }
  }

  return {
    ...result,
    percent,
    passed,
    passingScore: PASS_PERCENT,
    certification,
    questionCount: result.total,
  };
}

function certificateCode(slug: string) {
  const prefix = slug.replace(/[^a-z0-9]/gi, "").slice(0, 4).toUpperCase() || "IAM";
  const suffix = randomInt(0, 36 ** 6).toString(36).toUpperCase().padStart(6, "0");
  return `IAMODE-${prefix}-${suffix}`;
}
